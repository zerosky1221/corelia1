import { useState, useRef, useEffect } from 'react';
import { Message } from '../../types';
import { formatRelativeTime } from '../../utils/format';
import { useAuth } from '../../hooks/useAuth';
import { Button } from '../common/Button';

interface DealChatProps {
  messages: Message[];
  onSendMessage: (message: string) => Promise<void>;
  isLoading?: boolean;
  disabled?: boolean;
}

export function DealChat({
  messages,
  onSendMessage,
  isLoading = false,
  disabled = false,
}: DealChatProps) {
  const { user } = useAuth();
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || isLoading || disabled) return;

    await onSendMessage(inputValue.trim());
    setInputValue('');
  };

  return (
    <div className="flex flex-col h-full">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((msg) => {
          const isSystem = msg.type === 'SYSTEM';
          const isMine = msg.sender?.id === user?.id;

          if (isSystem) {
            return (
              <div key={msg.id} className="flex justify-center">
                <div className="bg-bg-card px-3 py-1.5 rounded-lg">
                  <p className="text-xs text-text-secondary">{msg.message}</p>
                </div>
              </div>
            );
          }

          return (
            <div
              key={msg.id}
              className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] ${
                  isMine
                    ? 'bg-accent-copper text-white rounded-t-2xl rounded-bl-2xl'
                    : 'bg-bg-card text-text-primary rounded-t-2xl rounded-br-2xl'
                } px-4 py-2`}
              >
                {!isMine && msg.sender && (
                  <p className="text-xs font-medium text-accent-copper mb-1">
                    {msg.sender.firstName}
                  </p>
                )}
                <p className="text-sm break-words">{msg.message}</p>
                <p
                  className={`text-xs mt-1 ${
                    isMine ? 'text-white/70' : 'text-text-secondary'
                  }`}
                >
                  {formatRelativeTime(msg.createdAt)}
                </p>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      {!disabled && (
        <form onSubmit={handleSubmit} className="p-4 border-t border-border">
          <div className="flex gap-2">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Type a message..."
              className="flex-1 px-4 py-2 bg-bg-card border border-border rounded-pill text-text-primary placeholder-text-secondary focus:border-accent-copper focus:outline-none"
              disabled={isLoading}
            />
            <Button
              type="submit"
              disabled={!inputValue.trim() || isLoading}
              className="rounded-full w-10 h-10 p-0"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 20"
                fill="currentColor"
                className="w-5 h-5"
              >
                <path d="M3.105 2.289a.75.75 0 00-.826.95l1.414 4.925A1.5 1.5 0 005.135 9.25h6.115a.75.75 0 010 1.5H5.135a1.5 1.5 0 00-1.442 1.086l-1.414 4.926a.75.75 0 00.826.95 28.896 28.896 0 0015.293-7.154.75.75 0 000-1.115A28.897 28.897 0 003.105 2.289z" />
              </svg>
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
