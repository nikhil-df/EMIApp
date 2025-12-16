// Utility functions for EMI calculations and formatting

/**
 * Calculates the Monthly EMI using the standard EMI formula:
 *
 * EMI = [P × R × (1+R)^N] / [(1+R)^N – 1]
 *
 * Where:
 * P = Principal amount
 * R = Monthly interest rate (annualRate/12/100)
 * N = Number of months
 */
export const calculateEmi = ({
  principal,
  annualRate,
  tenure,
  tenureType, // 'years' | 'months'
}) => {
  const P = Number(principal) || 0;
  const yearlyRate = Number(annualRate) || 0;

  const N =
    tenureType === 'years'
      ? (Number(tenure) || 0) * 12
      : Number(tenure) || 0;

  if (P <= 0 || yearlyRate <= 0 || N <= 0) {
    return {
      emi: 0,
      totalInterest: 0,
      totalPayable: 0,
    };
  }

  const R = yearlyRate / 12 / 100; // Monthly interest rate

  // (1 + R)^N
  const factor = Math.pow(1 + R, N);

  // EMI formula implementation
  const emi = (P * R * factor) / (factor - 1);

  const totalPayable = emi * N;
  const totalInterest = totalPayable - P;

  return {
    emi,
    totalInterest,
    totalPayable,
  };
};

/**
 * Calculates processing fee amount based on principal:
 *
 * processingFeeAmount = P * (processingFeePercent / 100)
 */
export const calculateProcessingFee = ({ principal, processingFeePercent }) => {
  const P = Number(principal) || 0;
  const feePercent = Number(processingFeePercent) || 0;

  if (P <= 0 || feePercent <= 0) {
    return 0;
  }

  return (P * feePercent) / 100;
};

/**
 * Simple currency formatter.
 * Allows customizing currency symbol and minimum fraction digits.
 */
export const formatCurrency = (
  value,
  { currencySymbol = '₹', minimumFractionDigits = 0 } = {},
) => {
  const num = Number(value) || 0;

  return `${currencySymbol}${num.toLocaleString(undefined, {
    minimumFractionDigits,
    maximumFractionDigits: 2,
  })}`;
};


