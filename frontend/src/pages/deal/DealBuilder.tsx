import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../../contexts/ThemeContext';

// Steps
import { AssetDetailsStep } from './steps/AssetDetails';
import { DealPartiesStep } from './steps/DealParties';
import { DealTermsStep } from './steps/DealTerms';
import { ReviewCreateStep } from './steps/ReviewCreate';
import { EscrowSetupStep } from './steps/EscrowSetup';
import { BlockchainConfirmStep } from './steps/BlockchainConfirm';

export interface DealData {
  // Asset from marketplace (optional)
  assetId?: string;

  // Asset details
  assetName: string;
  assetType: 'physical' | 'digital' | 'real_estate';
  category: string;
  description: string;
  estimatedValue: number;
  location?: string;
  images?: string[];

  // Parties
  role: 'buyer' | 'seller';
  counterpartyEmail?: string;
  counterpartyId?: string;

  // Terms
  dealPrice: number;
  useEscrow: boolean;
  deliveryTerms: string;
  inspectionPeriod: number;

  // Calculated
  platformFee: number;
  escrowFee: number;
  totalAmount: number;

  // Result
  dealId?: string;
}

const STEPS = [
  { id: 'asset', title: 'Asset Details' },
  { id: 'parties', title: 'Deal Parties' },
  { id: 'terms', title: 'Deal Terms' },
  { id: 'review', title: 'Review & Create' },
  { id: 'escrow', title: 'Escrow Setup' },
  { id: 'blockchain', title: 'Confirmation' },
];

export function DealBuilder() {
  const { colors } = useTheme();
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [dealData, setDealData] = useState<Partial<DealData>>({
    assetType: 'digital',
    role: 'buyer',
    useEscrow: true,
    inspectionPeriod: 3,
  });

  const updateDealData = (data: Partial<DealData>) => {
    setDealData(prev => ({ ...prev, ...data }));
  };

  const nextStep = () => {
    if (currentStep < STEPS.length - 1) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    } else {
      navigate(-1);
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 0:
        return <AssetDetailsStep data={dealData} onUpdate={updateDealData} onNext={nextStep} onBack={prevStep} />;
      case 1:
        return <DealPartiesStep data={dealData} onUpdate={updateDealData} onNext={nextStep} onBack={prevStep} />;
      case 2:
        return <DealTermsStep data={dealData} onUpdate={updateDealData} onNext={nextStep} onBack={prevStep} />;
      case 3:
        return <ReviewCreateStep data={dealData} onUpdate={updateDealData} onNext={nextStep} onBack={prevStep} />;
      case 4:
        return <EscrowSetupStep data={dealData} onUpdate={updateDealData} onNext={nextStep} onBack={prevStep} />;
      case 5:
        return <BlockchainConfirmStep data={dealData} onComplete={() => {
          // Navigate to the deal details page with the created deal ID
          if (dealData.dealId) {
            navigate(`/deal/${dealData.dealId}`);
          } else {
            navigate('/deals');
          }
        }} />;
      default:
        return null;
    }
  };

  return (
    <div style={{ backgroundColor: colors.background }} className="min-h-screen">
      {renderStep()}
    </div>
  );
}
