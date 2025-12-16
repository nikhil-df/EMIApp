import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { formatCurrency } from '../utils/calculations';

const ResultRow = ({ label, value, currencySymbol }) => (
  <View style={styles.row}>
    <Text style={styles.rowLabel}>{label}</Text>
    <Text style={styles.rowValue}>{formatCurrency(value, { currencySymbol, minimumFractionDigits: 0 })}</Text>
  </View>
);

const ResultCard = ({
  principal,
  emi,
  totalInterest,
  totalPayable,
  processingFeeAmount,
  grandTotal,
  currencySymbol,
}) => {
  if (!principal || !emi) {
    return null;
  }

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Loan Summary</Text>
      <ResultRow label="Monthly EMI" value={emi} currencySymbol={currencySymbol} />
      <ResultRow label="Principal Amount" value={principal} currencySymbol={currencySymbol} />
      <ResultRow label="Total Interest Payable" value={totalInterest} currencySymbol={currencySymbol} />
      <ResultRow label="Total Amount Payable" value={totalPayable} currencySymbol={currencySymbol} />
      <ResultRow label="Processing Fee" value={processingFeeAmount} currencySymbol={currencySymbol} />
      <ResultRow label="Grand Total" value={grandTotal} currencySymbol={currencySymbol} />
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginTop: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },
  rowLabel: {
    fontSize: 14,
    color: '#4B5563',
  },
  rowValue: {
    fontSize: 15,
    color: '#111827',
    fontWeight: '600',
  },
});

export default ResultCard;


