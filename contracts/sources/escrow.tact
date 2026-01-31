import "@stdlib/deploy";
import "@stdlib/ownable";

// Messages
message InitEscrow {
    dealId: Int as uint64;
    buyer: Address;
    seller: Address;
    amount: Int as coins;
    fee: Int as coins;
}

message BuyerDeposit {
    dealId: Int as uint64;
}

message SellerConfirmTransfer {
    dealId: Int as uint64;
}

message BuyerConfirmReceipt {
    dealId: Int as uint64;
}

message CancelDeal {
    dealId: Int as uint64;
}

message OpenDispute {
    dealId: Int as uint64;
    reason: String;
}

message ResolveDispute {
    dealId: Int as uint64;
    refundBuyer: Bool;
}

// Deal status enum
const STATUS_CREATED: Int = 0;
const STATUS_FUNDED: Int = 1;
const STATUS_TRANSFERRED: Int = 2;
const STATUS_COMPLETED: Int = 3;
const STATUS_DISPUTED: Int = 4;
const STATUS_CANCELLED: Int = 5;
const STATUS_REFUNDED: Int = 6;

// Deal structure
struct Deal {
    dealId: Int as uint64;
    buyer: Address;
    seller: Address;
    amount: Int as coins;
    fee: Int as coins;
    status: Int as uint8;
    createdAt: Int as uint64;
}

contract CoreliaEscrow with Deployable, Ownable {
    owner: Address;
    feeCollector: Address;
    deals: map<Int, Deal>;
    dealCount: Int as uint64;

    init(feeCollector: Address) {
        self.owner = sender();
        self.feeCollector = feeCollector;
        self.dealCount = 0;
    }

    // Initialize a new escrow deal
    receive(msg: InitEscrow) {
        require(msg.amount > 0, "Amount must be positive");
        require(msg.buyer != msg.seller, "Buyer and seller must be different");

        let deal = Deal{
            dealId: msg.dealId,
            buyer: msg.buyer,
            seller: msg.seller,
            amount: msg.amount,
            fee: msg.fee,
            status: STATUS_CREATED,
            createdAt: now()
        };

        self.deals.set(msg.dealId, deal);
        self.dealCount = self.dealCount + 1;
    }

    // Buyer deposits funds
    receive(msg: BuyerDeposit) {
        let deal = self.deals.get(msg.dealId);
        require(deal != null, "Deal not found");

        let d = deal!!;
        require(sender() == d.buyer, "Only buyer can deposit");
        require(d.status == STATUS_CREATED, "Invalid deal status");

        let totalRequired = d.amount + d.fee;
        require(context().value >= totalRequired, "Insufficient funds");

        // Update status
        d.status = STATUS_FUNDED;
        self.deals.set(msg.dealId, d);
    }

    // Seller confirms asset transfer
    receive(msg: SellerConfirmTransfer) {
        let deal = self.deals.get(msg.dealId);
        require(deal != null, "Deal not found");

        let d = deal!!;
        require(sender() == d.seller, "Only seller can confirm transfer");
        require(d.status == STATUS_FUNDED, "Invalid deal status");

        d.status = STATUS_TRANSFERRED;
        self.deals.set(msg.dealId, d);
    }

    // Buyer confirms receipt - releases funds
    receive(msg: BuyerConfirmReceipt) {
        let deal = self.deals.get(msg.dealId);
        require(deal != null, "Deal not found");

        let d = deal!!;
        require(sender() == d.buyer, "Only buyer can confirm receipt");
        require(d.status == STATUS_TRANSFERRED, "Invalid deal status");

        // Send payment to seller
        send(SendParameters{
            to: d.seller,
            value: d.amount,
            mode: SendIgnoreErrors,
            body: "Payment from Corelia escrow".asComment()
        });

        // Send fee to collector
        if (d.fee > 0) {
            send(SendParameters{
                to: self.feeCollector,
                value: d.fee,
                mode: SendIgnoreErrors,
                body: "Corelia platform fee".asComment()
            });
        }

        d.status = STATUS_COMPLETED;
        self.deals.set(msg.dealId, d);
    }

    // Cancel deal (before funded or by seller after funded)
    receive(msg: CancelDeal) {
        let deal = self.deals.get(msg.dealId);
        require(deal != null, "Deal not found");

        let d = deal!!;

        if (d.status == STATUS_CREATED) {
            // Anyone can cancel before funding
            require(sender() == d.buyer || sender() == d.seller, "Not authorized");
            d.status = STATUS_CANCELLED;
        } else if (d.status == STATUS_FUNDED) {
            // Only seller can cancel after funding (refunds buyer)
            require(sender() == d.seller, "Only seller can cancel after funding");

            // Refund buyer
            send(SendParameters{
                to: d.buyer,
                value: d.amount + d.fee,
                mode: SendIgnoreErrors,
                body: "Refund from Corelia escrow".asComment()
            });

            d.status = STATUS_REFUNDED;
        } else {
            require(false, "Cannot cancel in current status");
        }

        self.deals.set(msg.dealId, d);
    }

    // Open dispute
    receive(msg: OpenDispute) {
        let deal = self.deals.get(msg.dealId);
        require(deal != null, "Deal not found");

        let d = deal!!;
        require(sender() == d.buyer || sender() == d.seller, "Not authorized");
        require(d.status == STATUS_FUNDED || d.status == STATUS_TRANSFERRED, "Invalid status for dispute");

        d.status = STATUS_DISPUTED;
        self.deals.set(msg.dealId, d);
    }

    // Owner resolves dispute
    receive(msg: ResolveDispute) {
        self.requireOwner();

        let deal = self.deals.get(msg.dealId);
        require(deal != null, "Deal not found");

        let d = deal!!;
        require(d.status == STATUS_DISPUTED, "Deal is not disputed");

        if (msg.refundBuyer) {
            // Refund buyer
            send(SendParameters{
                to: d.buyer,
                value: d.amount + d.fee,
                mode: SendIgnoreErrors,
                body: "Dispute resolved - refund".asComment()
            });
            d.status = STATUS_REFUNDED;
        } else {
            // Pay seller
            send(SendParameters{
                to: d.seller,
                value: d.amount,
                mode: SendIgnoreErrors,
                body: "Dispute resolved - payment".asComment()
            });

            // Send fee to collector
            if (d.fee > 0) {
                send(SendParameters{
                    to: self.feeCollector,
                    value: d.fee,
                    mode: SendIgnoreErrors,
                    body: "Corelia platform fee".asComment()
                });
            }
            d.status = STATUS_COMPLETED;
        }

        self.deals.set(msg.dealId, d);
    }

    // Getters
    get fun getDeal(dealId: Int): Deal? {
        return self.deals.get(dealId);
    }

    get fun getDealCount(): Int {
        return self.dealCount;
    }

    get fun getFeeCollector(): Address {
        return self.feeCollector;
    }

    // Update fee collector (owner only)
    receive("updateFeeCollector") {
        self.requireOwner();
        // Would need additional message with new address
    }
}
