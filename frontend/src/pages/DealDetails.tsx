import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Clock, CheckCircle, AlertCircle, Send, Loader2 } from 'lucide-react';
import { dealsApi } from '../api/deals.api';
import { Deal, Message, DEAL_STATUS_LABELS } from '../types';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../hooks/useAuth';
import { BottomNav } from '../components/layout/BottomNav';
import { formatPrice, formatDate } from '../utils/format';

export default function DealDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { colors } = useTheme();
  const { user, refreshUser } = useAuth();

  const [deal, setDeal] = useState<Deal | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [newMessage, setNewMessage] = useState('');

  const fetchDeal = useCallback(async () => {
    if (!id) return;
    try {
      const data = await dealsApi.getDealById(id);
      setDeal(data);
      setMessages(data.messages || []);
    } catch (err) {
      setError('Failed to load deal');
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchDeal();
  }, [fetchDeal]);

  const handleAction = async (
    action: () => Promise<Deal>,
    successMessage: string
  ) => {
    setIsActionLoading(true);
    try {
      const updatedDeal = await action();
      setDeal(updatedDeal);
      await refreshUser();
      alert(successMessage);
      fetchDeal();
    } catch (err) {
      alert('Action failed. Please try again.');
    } finally {
      setIsActionLoading(false);
    }
  };

  const handlePay = async () => {
    if (!deal) return;
    if (!confirm(`Pay ${formatPrice(deal.amount)} for this deal?`)) return;
    await handleAction(() => dealsApi.payDeal(deal.id), 'Payment successful!');
  };

  const handleConfirmTransfer = async () => {
    if (!confirm('Confirm that you have transferred the asset?')) return;
    if (!deal) return;
    await handleAction(() => dealsApi.confirmTransfer(deal.id), 'Transfer confirmed!');
  };

  const handleConfirmReceipt = async () => {
    if (!confirm('Confirm that you have received the asset? This will release the payment.')) return;
    if (!deal) return;
    await handleAction(() => dealsApi.confirmReceipt(deal.id), 'Deal completed!');
  };

  const handleCancel = async () => {
    if (!confirm('Are you sure you want to cancel this deal?')) return;
    if (!deal) return;
    await handleAction(() => dealsApi.cancelDeal(deal.id), 'Deal cancelled');
  };

  const handleDispute = async () => {
    const reason = prompt('Please describe the issue:');
    if (!reason || !deal) return;
    await handleAction(() => dealsApi.openDispute(deal.id, reason), 'Dispute opened');
  };

  const handleSendMessage = async () => {
    if (!deal || !newMessage.trim()) return;
    try {
      const msg = await dealsApi.sendMessage(deal.id, { message: newMessage.trim() });
      setMessages((prev) => [...prev, msg]);
      setNewMessage('');
    } catch (err) {
      alert('Failed to send message');
    }
  };

  const isBuyer = user?.id === deal?.buyer?.id;
  const isSeller = user?.id === deal?.seller?.id;
  const isClosed = ['COMPLETED', 'CANCELLED', 'REFUNDED'].includes(deal?.status || '');

  const getStatusColor = () => {
    if (!deal) return colors.text;
    if (['COMPLETED'].includes(deal.status)) return colors.success;
    if (['DISPUTED', 'CANCELLED'].includes(deal.status)) return colors.error;
    return colors.primary;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: colors.background }}>
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: colors.primary }} />
      </div>
    );
  }

  if (error || !deal) {
    return (
      <div className="min-h-screen pb-24" style={{ backgroundColor: colors.background }}>
        <div className="px-6 pt-14">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-sm mb-6"
            style={{ color: colors.textSecondary }}
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
            <span>Back</span>
          </button>
          <div className="text-center py-12">
            <p style={{ color: colors.error }}>{error || 'Deal not found'}</p>
          </div>
        </div>
        <BottomNav />
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-24" style={{ backgroundColor: colors.background }}>
      {/* Header */}
      <div className="px-6 pt-14 pb-6">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-sm mb-6"
          style={{ color: colors.textSecondary }}
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
          <span>Back</span>
        </button>

        <h1 className="text-2xl mb-2" style={{ fontFamily: 'Fraunces, serif', color: colors.text }}>
          Deal Details
        </h1>
        <p className="text-sm" style={{ color: colors.textSecondary }}>
          Created {formatDate(deal.createdAt)}
        </p>
      </div>

      {/* Status */}
      <div className="px-6 mb-6">
        <div
          className="rounded-xl p-5 border"
          style={{ backgroundColor: colors.surface, borderColor: colors.surfaceBorder }}
        >
          <div className="flex items-center gap-3 mb-3">
            {['COMPLETED'].includes(deal.status) ? (
              <CheckCircle className="w-5 h-5" style={{ color: colors.success }} />
            ) : ['DISPUTED', 'CANCELLED'].includes(deal.status) ? (
              <AlertCircle className="w-5 h-5" style={{ color: colors.error }} />
            ) : (
              <Clock className="w-5 h-5" style={{ color: colors.primary }} />
            )}
            <p style={{ color: getStatusColor() }}>{DEAL_STATUS_LABELS[deal.status]}</p>
          </div>
          <p className="text-sm" style={{ color: colors.textSecondary }}>
            {deal.status === 'PENDING_PAYMENT' && 'Waiting for buyer to make payment'}
            {deal.status === 'PAYMENT_HELD' && 'Payment held in escrow. Waiting for asset transfer.'}
            {deal.status === 'ASSET_TRANSFERRED' && 'Asset transferred. Waiting for buyer confirmation.'}
            {deal.status === 'COMPLETED' && 'Deal completed successfully'}
            {deal.status === 'DISPUTED' && 'This deal is under dispute'}
            {deal.status === 'CANCELLED' && 'This deal has been cancelled'}
          </p>
        </div>
      </div>

      {/* Asset */}
      {deal.asset && (
        <div className="px-6 mb-6">
          <h3 className="text-sm uppercase tracking-wider mb-3" style={{ color: colors.textSecondary }}>
            Asset
          </h3>
          <button
            onClick={() => navigate(`/asset/${deal.asset!.id}`)}
            className="w-full rounded-xl p-5 border text-left"
            style={{ backgroundColor: colors.surface, borderColor: colors.surfaceBorder }}
          >
            <div className="flex items-center gap-4">
              {deal.asset.images?.[0] && (
                <img
                  src={deal.asset.images[0].startsWith('/') ? `${import.meta.env.VITE_API_URL || 'http://localhost:3000'}${deal.asset.images[0]}` : deal.asset.images[0]}
                  alt={deal.asset.title}
                  className="w-16 h-16 rounded-lg object-cover"
                />
              )}
              <div>
                <p style={{ color: colors.text }}>{deal.asset.title}</p>
                <p
                  className="text-lg font-semibold"
                  style={{ fontFamily: 'Fraunces, serif', color: colors.primary }}
                >
                  {formatPrice(deal.amount)}
                </p>
              </div>
            </div>
          </button>
        </div>
      )}

      {/* Counterparty */}
      <div className="px-6 mb-6">
        <h3 className="text-sm uppercase tracking-wider mb-3" style={{ color: colors.textSecondary }}>
          {isBuyer ? 'Seller' : 'Buyer'}
        </h3>
        <div
          className="rounded-xl p-5 border"
          style={{ backgroundColor: colors.surface, borderColor: colors.surfaceBorder }}
        >
          <p style={{ color: colors.text }}>
            {isBuyer
              ? `${deal.seller?.firstName || 'Unknown'} ${deal.seller?.lastName || ''}`
              : `${deal.buyer?.firstName || 'Unknown'} ${deal.buyer?.lastName || ''}`}
          </p>
          <p className="text-sm mt-1" style={{ color: colors.textSecondary }}>
            @{isBuyer ? deal.seller?.username : deal.buyer?.username}
          </p>
        </div>
      </div>

      {/* Actions */}
      {!isClosed && (
        <div className="px-6 mb-6 space-y-3">
          {deal.status === 'PENDING_PAYMENT' && isBuyer && (
            <button
              onClick={handlePay}
              disabled={isActionLoading}
              className="w-full rounded-xl py-4 flex items-center justify-center gap-2 disabled:opacity-50"
              style={{ backgroundColor: colors.primary, color: colors.background }}
            >
              {isActionLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : null}
              Pay {formatPrice(deal.amount)}
            </button>
          )}

          {deal.status === 'PAYMENT_HELD' && isSeller && (
            <button
              onClick={handleConfirmTransfer}
              disabled={isActionLoading}
              className="w-full rounded-xl py-4 disabled:opacity-50"
              style={{ backgroundColor: colors.primary, color: colors.background }}
            >
              Confirm Transfer
            </button>
          )}

          {deal.status === 'ASSET_TRANSFERRED' && isBuyer && (
            <button
              onClick={handleConfirmReceipt}
              disabled={isActionLoading}
              className="w-full rounded-xl py-4 disabled:opacity-50"
              style={{ backgroundColor: colors.success, color: colors.background }}
            >
              Confirm Receipt
            </button>
          )}

          {!['DISPUTED', 'COMPLETED', 'CANCELLED'].includes(deal.status) && (
            <>
              <button
                onClick={handleCancel}
                disabled={isActionLoading}
                className="w-full rounded-xl py-4 border disabled:opacity-50"
                style={{ backgroundColor: colors.surface, color: colors.text, borderColor: colors.surfaceBorder }}
              >
                Cancel Deal
              </button>
              <button
                onClick={handleDispute}
                disabled={isActionLoading}
                className="w-full rounded-xl py-4 disabled:opacity-50"
                style={{ backgroundColor: colors.error, color: colors.background }}
              >
                Open Dispute
              </button>
            </>
          )}
        </div>
      )}

      {/* Messages */}
      <div className="px-6 mb-6">
        <h3 className="text-sm uppercase tracking-wider mb-3" style={{ color: colors.textSecondary }}>
          Messages
        </h3>
        <div
          className="rounded-xl border"
          style={{ backgroundColor: colors.surface, borderColor: colors.surfaceBorder }}
        >
          <div className="max-h-64 overflow-y-auto p-4 space-y-3">
            {messages.length === 0 ? (
              <p className="text-center text-sm" style={{ color: colors.textSecondary }}>
                No messages yet
              </p>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`p-3 rounded-lg ${msg.sender?.id === user?.id ? 'ml-8' : 'mr-8'}`}
                  style={{
                    backgroundColor: msg.sender?.id === user?.id ? colors.primary : colors.surfaceBorder,
                    color: msg.sender?.id === user?.id ? colors.background : colors.text,
                  }}
                >
                  <p className="text-sm">{msg.message}</p>
                  <p className="text-xs mt-1 opacity-70">
                    {formatDate(msg.createdAt)}
                  </p>
                </div>
              ))
            )}
          </div>

          {!isClosed && (
            <div
              className="p-3 border-t flex gap-2"
              style={{ borderColor: colors.surfaceBorder }}
            >
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Type a message..."
                className="flex-1 px-4 py-2 rounded-lg border focus:outline-none"
                style={{
                  backgroundColor: colors.background,
                  borderColor: colors.surfaceBorder,
                  color: colors.text,
                }}
                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
              />
              <button
                onClick={handleSendMessage}
                className="p-2 rounded-lg"
                style={{ backgroundColor: colors.primary, color: colors.background }}
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
