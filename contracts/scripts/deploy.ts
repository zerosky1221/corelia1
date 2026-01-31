import { Address, toNano, TonClient, WalletContractV4 } from '@ton/ton';
import { mnemonicToPrivateKey } from '@ton/crypto';

async function deploy() {
  console.log('Deploying Corelia Escrow Contract...');

  // Configuration
  const MNEMONIC = process.env.DEPLOYER_MNEMONIC?.split(' ') || [];
  const NETWORK = process.env.TON_NETWORK || 'testnet';
  const FEE_COLLECTOR = process.env.FEE_COLLECTOR_ADDRESS || '';

  if (MNEMONIC.length !== 24) {
    console.error('Error: Invalid mnemonic. Set DEPLOYER_MNEMONIC environment variable.');
    process.exit(1);
  }

  if (!FEE_COLLECTOR) {
    console.error('Error: Set FEE_COLLECTOR_ADDRESS environment variable.');
    process.exit(1);
  }

  // Connect to TON
  const endpoint = NETWORK === 'mainnet'
    ? 'https://toncenter.com/api/v2/jsonRPC'
    : 'https://testnet.toncenter.com/api/v2/jsonRPC';

  const client = new TonClient({ endpoint });

  // Prepare wallet
  const keyPair = await mnemonicToPrivateKey(MNEMONIC);
  const wallet = WalletContractV4.create({
    publicKey: keyPair.publicKey,
    workchain: 0,
  });

  const walletContract = client.open(wallet);
  const walletBalance = await walletContract.getBalance();

  console.log(`Deployer wallet: ${wallet.address.toString()}`);
  console.log(`Balance: ${walletBalance / BigInt(1e9)} TON`);

  if (walletBalance < toNano('0.5')) {
    console.error('Error: Insufficient balance. Need at least 0.5 TON.');
    process.exit(1);
  }

  // Note: In production, you would:
  // 1. Compile the Tact contract using `npm run build`
  // 2. Import the compiled contract wrapper
  // 3. Deploy using the wrapper's deploy method

  console.log(`
Deployment configuration:
- Network: ${NETWORK}
- Fee Collector: ${FEE_COLLECTOR}

To complete deployment:
1. Run 'npm run build' to compile the Tact contract
2. Update this script to use the compiled contract
3. Run 'npm run deploy' again

Contract source: sources/escrow.tact
  `);
}

deploy().catch(console.error);
