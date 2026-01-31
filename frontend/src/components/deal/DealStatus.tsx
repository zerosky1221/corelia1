import { DealStatus as DealStatusType } from '../../types';

interface DealStatusStepperProps {
  status: DealStatusType;
}

const steps = [
  { status: 'PENDING_PAYMENT', label: 'Created' },
  { status: 'PAYMENT_HELD', label: 'Paid' },
  { status: 'ASSET_TRANSFERRED', label: 'Transferred' },
  { status: 'COMPLETED', label: 'Completed' },
] as const;

const statusOrder: Record<DealStatusType, number> = {
  PENDING: 0,
  PENDING_PAYMENT: 0,
  AWAITING_SELLER: 0,
  AWAITING_PAYMENT: 0,
  IN_ESCROW: 1,
  PAYMENT_HELD: 1,
  SHIPPED: 2,
  DELIVERED: 2,
  ASSET_TRANSFERRED: 2,
  CONFIRMED: 3,
  COMPLETED: 4,
  DISPUTED: -1,
  CANCELLED: -1,
  REFUNDED: -1,
};

export function DealStatusStepper({ status }: DealStatusStepperProps) {
  const currentStep = statusOrder[status];
  const isSpecialStatus = currentStep === -1;

  if (isSpecialStatus) {
    return (
      <div className="flex items-center justify-center py-4">
        <div
          className={`px-4 py-2 rounded-pill font-medium ${
            status === 'DISPUTED'
              ? 'bg-error/20 text-error'
              : status === 'REFUNDED'
              ? 'bg-warning/20 text-warning'
              : 'bg-bg-card text-text-secondary'
          }`}
        >
          {status === 'DISPUTED' && 'Deal is in dispute'}
          {status === 'CANCELLED' && 'Deal was cancelled'}
          {status === 'REFUNDED' && 'Payment was refunded'}
        </div>
      </div>
    );
  }

  return (
    <div className="py-4">
      <div className="flex items-center justify-between">
        {steps.map((step, index) => {
          const isCompleted = currentStep >= index;
          const isCurrent = currentStep === index;

          return (
            <div key={step.status} className="flex flex-col items-center flex-1">
              {/* Step indicator */}
              <div className="relative flex items-center w-full">
                {index > 0 && (
                  <div
                    className={`absolute left-0 right-1/2 h-0.5 -translate-y-1/2 top-1/2 ${
                      isCompleted ? 'bg-accent-copper' : 'bg-border'
                    }`}
                  />
                )}
                {index < steps.length - 1 && (
                  <div
                    className={`absolute left-1/2 right-0 h-0.5 -translate-y-1/2 top-1/2 ${
                      currentStep > index ? 'bg-accent-copper' : 'bg-border'
                    }`}
                  />
                )}
                <div
                  className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center mx-auto ${
                    isCompleted
                      ? 'bg-accent-copper'
                      : 'bg-bg-card border-2 border-border'
                  }`}
                >
                  {isCompleted ? (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                      className="w-4 h-4 text-white"
                    >
                      <path
                        fillRule="evenodd"
                        d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z"
                        clipRule="evenodd"
                      />
                    </svg>
                  ) : (
                    <span className="text-xs text-text-secondary">{index + 1}</span>
                  )}
                </div>
              </div>
              {/* Label */}
              <span
                className={`mt-2 text-xs font-medium ${
                  isCurrent ? 'text-accent-copper' : 'text-text-secondary'
                }`}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
