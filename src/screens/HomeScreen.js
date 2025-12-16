import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  useColorScheme,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg from 'react-native-svg';
import { VictoryPie } from 'victory-native';
import InputField from '../components/InputField';
import ResultCard from '../components/ResultCard';
import {
  calculateEmi,
  calculateProcessingFee,
  formatCurrency,
} from '../utils/calculations';

const TENURE_TYPES = {
  YEARS: 'years',
  MONTHS: 'months',
};

const HomeScreen = () => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const [loanAmount, setLoanAmount] = useState('');
  const [interestRate, setInterestRate] = useState('');
  const [tenure, setTenure] = useState('');
  const [tenureType, setTenureType] = useState(TENURE_TYPES.YEARS);
  const [processingFee, setProcessingFee] = useState('');
  const [showResults, setShowResults] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const newErrors = {};

    if (!loanAmount || Number(loanAmount) <= 0) {
      newErrors.loanAmount = 'Enter a valid loan amount';
    }
    if (!interestRate || Number(interestRate) <= 0) {
      newErrors.interestRate = 'Enter a valid interest rate';
    }
    if (!tenure || Number(tenure) <= 0) {
      newErrors.tenure = 'Enter a valid tenure';
    }
    if (processingFee && Number(processingFee) < 0) {
      newErrors.processingFee = 'Processing fee cannot be negative';
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const {
    emi,
    totalInterest,
    totalPayable,
    processingFeeAmount,
    grandTotal,
  } = useMemo(() => {
    const base = calculateEmi({
      principal: loanAmount,
      annualRate: interestRate,
      tenure,
      tenureType,
    });

    const feeAmount = calculateProcessingFee({
      principal: loanAmount,
      processingFeePercent: processingFee,
    });

    return {
      emi: base.emi,
      totalInterest: base.totalInterest,
      totalPayable: base.totalPayable,
      processingFeeAmount: feeAmount,
      grandTotal: base.totalPayable + feeAmount,
    };
  }, [loanAmount, interestRate, tenure, tenureType, processingFee]);

  const onCalculate = () => {
    if (validate()) {
      setShowResults(true);
    } else {
      setShowResults(false);
    }
  };

  const onReset = () => {
    setLoanAmount('');
    setInterestRate('');
    setTenure('');
    setProcessingFee('');
    setTenureType(TENURE_TYPES.YEARS);
    setShowResults(false);
    setErrors({});
  };

  const principalValue = Number(loanAmount) || 0;
  const interestValue = totalInterest || 0;

  const backgroundColor = isDark ? '#020617' : '#F3F4F6';
  const cardBackground = isDark ? '#111827' : '#FFFFFF';
  const primaryText = isDark ? '#F9FAFB' : '#111827';
  const secondaryText = isDark ? '#9CA3AF' : '#6B7280';

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <SafeAreaView style={[styles.safeArea, { backgroundColor }]}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
        <Text style={[styles.appTitle, { color: primaryText }]}>
          EMI Calculator
        </Text>
        <Text style={[styles.subtitle, { color: secondaryText }]}>
          Plan your loan with a clear monthly repayment summary.
        </Text>

        <View style={[styles.card, { backgroundColor: cardBackground }]}>
          <InputField
            label="Loan Amount"
            value={loanAmount}
            onChangeText={setLoanAmount}
            placeholder="e.g. 500000"
            suffix="₹"
            error={errors.loanAmount}
          />

          <InputField
            label="Interest Rate (% per annum)"
            value={interestRate}
            onChangeText={setInterestRate}
            placeholder="e.g. 8.5"
            suffix="%"
            error={errors.interestRate}
          />

          <View style={styles.row}>
            <View style={styles.rowHalf}>
              <InputField
                label="Loan Tenure"
                value={tenure}
                onChangeText={setTenure}
                placeholder="e.g. 20"
                error={errors.tenure}
              />
            </View>
            <View style={[styles.rowHalf, styles.tenureToggleContainer]}>
              <Text style={styles.toggleLabel}>Tenure Type</Text>
              <View style={styles.toggleRow}>
                <TouchableOpacity
                  style={[
                    styles.chip,
                    tenureType === TENURE_TYPES.YEARS && styles.chipSelected,
                  ]}
                  onPress={() => setTenureType(TENURE_TYPES.YEARS)}
                >
                  <Text
                    style={[
                      styles.chipText,
                      tenureType === TENURE_TYPES.YEARS && styles.chipTextSelected,
                    ]}
                  >
                    Years
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.chip,
                    tenureType === TENURE_TYPES.MONTHS && styles.chipSelected,
                  ]}
                  onPress={() => setTenureType(TENURE_TYPES.MONTHS)}
                >
                  <Text
                    style={[
                      styles.chipText,
                      tenureType === TENURE_TYPES.MONTHS && styles.chipTextSelected,
                    ]}
                  >
                    Months
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          <InputField
            label="Processing Fee (%)"
            value={processingFee}
            onChangeText={setProcessingFee}
            placeholder="e.g. 1"
            suffix="%"
            error={errors.processingFee}
          />

          <View style={styles.buttonRow}>
            <TouchableOpacity
              style={[styles.button, styles.secondaryButton]}
              onPress={onReset}
            >
              <Text style={styles.secondaryButtonText}>Reset</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.button} onPress={onCalculate}>
              <Text style={styles.buttonText}>Calculate</Text>
            </TouchableOpacity>
          </View>
        </View>

        {showResults && principalValue > 0 && emi > 0 ? (
          <>
            <View style={[styles.emiCard, { backgroundColor: cardBackground }]}>
              <Text style={[styles.emiLabel, { color: secondaryText }]}>
                Monthly EMI
              </Text>
              <Text style={[styles.emiValue, { color: primaryText }]}>
                {formatCurrency(emi, { currencySymbol: '₹' })}
              </Text>
            </View>

            <View style={[styles.card, { backgroundColor: cardBackground }]}>
              <Text style={[styles.sectionTitle, { color: primaryText }]}>
                Breakdown
              </Text>

              <View style={styles.chartRow}>
                <View style={styles.chartContainer}>
                  <Svg width="100%" height="100%" viewBox="0 0 300 300">
                    <VictoryPie
                      standalone={false}
                      width={300}
                      height={300}
                      innerRadius={70}
                      data={[
                        { x: 'Principal', y: principalValue },
                        { x: 'Interest', y: interestValue },
                      ]}
                      colorScale={['#2563EB', '#F97316']}
                      labels={() => null}
                    />
                  </Svg>
                </View>
                <View style={styles.legendContainer}>
                  <View style={styles.legendItem}>
                    <View
                      style={[styles.legendDot, { backgroundColor: '#2563EB' }]}
                    />
                    <Text style={[styles.legendLabel, { color: primaryText }]}>
                      Principal
                    </Text>
                  </View>
                  <View style={styles.legendItem}>
                    <View
                      style={[styles.legendDot, { backgroundColor: '#F97316' }]}
                    />
                    <Text style={[styles.legendLabel, { color: primaryText }]}>
                      Total Interest
                    </Text>
                  </View>
                </View>
              </View>
            </View>

            <ResultCard
              principal={principalValue}
              emi={emi}
              totalInterest={totalInterest}
              totalPayable={totalPayable}
              processingFeeAmount={processingFeeAmount}
              grandTotal={grandTotal}
              currencySymbol="₹"
            />
          </>
        ) : null}
        </ScrollView>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  appTitle: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    marginBottom: 16,
  },
  card: {
    borderRadius: 20,
    padding: 16,
    marginTop: 12,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
  emiCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: 20,
    padding: 24,
    marginTop: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  emiLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  emiValue: {
    fontSize: 20,
    fontWeight: '700',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  rowHalf: {
    flex: 1,
  },
  tenureToggleContainer: {
    marginTop: 8,
  },
  toggleLabel: {
    fontSize: 14,
    color: '#4B5563',
    marginBottom: 6,
    fontWeight: '500',
  },
  toggleRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#F9FAFB',
  },
  currencyChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#F9FAFB',
  },
  chipSelected: {
    backgroundColor: '#2563EB',
    borderColor: '#2563EB',
  },
  chipText: {
    fontSize: 13,
    color: '#374151',
  },
  chipTextSelected: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
    gap: 12,
  },
  button: {
    flex: 1,
    backgroundColor: '#2563EB',
    borderRadius: 999,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#2563EB',
    shadowOpacity: 0.3,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
  secondaryButton: {
    backgroundColor: '#EFF6FF',
    shadowOpacity: 0,
  },
  secondaryButtonText: {
    color: '#1D4ED8',
    fontSize: 15,
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  chartRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  chartContainer: {
    width: 160,
    height: 160,
  },
  legendContainer: {
    flex: 1,
    gap: 10,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 999,
    marginRight: 8,
  },
  legendLabel: {
    fontSize: 14,
  },
});

export default HomeScreen;


