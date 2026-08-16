import React, { useMemo, useState } from 'react';
import { View, Text, TextInput, StyleSheet, ScrollView, SafeAreaView, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { differenceInCalendarDays } from 'date-fns';
import { Button } from '../src/components/Button';
import { SegmentedControl } from '../src/components/SegmentedControl';
import { Stepper } from '../src/components/Stepper';
import { DateField } from '../src/components/DateField';
import { colors, spacing, typography } from '../src/theme';
import { calculateReservePay, EmploymentStatus } from '../src/lib/calculator';
import { buildChecklistForStint } from '../src/data/checklistTemplates';
import { setDraftStint } from '../src/lib/draftStore';
import { Stint } from '../src/lib/storage';
import { useI18n } from '../src/lib/i18n';

export default function NewCalculation() {
  const router = useRouter();
  const { t } = useI18n();
  const EMPLOYMENT_OPTIONS: { value: EmploymentStatus; label: string }[] = [
    { value: 'employed', label: t('employment.employed') },
    { value: 'self_employed', label: t('employment.self_employed') },
    { value: 'student', label: t('employment.student') },
    { value: 'other', label: t('employment.other') },
  ];
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());
  const [status, setStatus] = useState<EmploymentStatus>('employed');
  const [income, setIncome] = useState('');
  const [useEstimate, setUseEstimate] = useState(false);
  const [dependents, setDependents] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const serviceDays = useMemo(
    () => differenceInCalendarDays(endDate, startDate) + 1,
    [startDate, endDate]
  );
  // Not a hard block — extended emergency call-ups can genuinely run this
  // long — just a nudge in case a date picker slip (e.g. wrong year) is to blame.
  const unusuallyLongRange = serviceDays > 120;

  const needsIncome = status === 'employed' || status === 'self_employed';
  const parsedIncome = income ? Number(income.replace(/[^\d.]/g, '')) : null;
  const canCalculate = serviceDays > 0 && (!needsIncome || useEstimate || (parsedIncome && parsedIncome > 0));

  function handleCalculate() {
    if (serviceDays <= 0) {
      setError(t('newCalc.dateError'));
      return;
    }
    setError(null);

    const result = calculateReservePay({
      employmentStatus: status,
      avgMonthlyIncome: needsIncome && !useEstimate ? parsedIncome : null,
      serviceDays,
    });

    const draft: Stint = {
      id: `draft-${Date.now()}`,
      startDateISO: startDate.toISOString(),
      endDateISO: endDate.toISOString(),
      serviceDays,
      employmentStatus: status,
      avgMonthlyIncome: needsIncome && !useEstimate ? parsedIncome : null,
      dependents,
      totalNIS: result.totalNIS,
      dailyRateNIS: result.dailyRateNIS,
      breakdown: result.breakdown,
      createdAtISO: new Date().toISOString(),
      checklist: buildChecklistForStint(endDate.toISOString()),
    };

    setDraftStint(draft);
    router.push(`/results/${draft.id}`);
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel={t('common.back')} hitSlop={12}>
          <Text style={styles.back}>›</Text>
        </Pressable>
        <Text style={styles.title}>{t('newCalc.title')}</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <DateField label={t('newCalc.startDate')} value={startDate} onChange={setStartDate} />
        <DateField label={t('newCalc.endDate')} value={endDate} onChange={setEndDate} minimumDate={startDate} />
        {error && <Text style={styles.error}>{error}</Text>}
        {!error && unusuallyLongRange && (
          <Text style={styles.warning}>{t('newCalc.longRangeWarning', { days: serviceDays })}</Text>
        )}

        <View style={styles.field}>
          <Text style={styles.label}>{t('newCalc.employmentStatus')}</Text>
          <SegmentedControl value={status} onChange={setStatus} options={EMPLOYMENT_OPTIONS} />
        </View>

        {needsIncome && (
          <View style={styles.field}>
            <Text style={styles.label}>{t('newCalc.incomeLabel')}</Text>
            {!useEstimate ? (
              <TextInput
                style={styles.input}
                value={income}
                onChangeText={setIncome}
                placeholder={t('newCalc.incomePlaceholder')}
                keyboardType="numeric"
                accessibilityLabel={t('newCalc.incomeA11y')}
              />
            ) : (
              <View style={styles.input}>
                <Text style={{ color: colors.inkSoft }}>{t('newCalc.incomeEstimateNote')}</Text>
              </View>
            )}
            <Text style={styles.ghostLink} onPress={() => setUseEstimate((v) => !v)}>
              {useEstimate ? t('newCalc.useExactLink') : t('newCalc.useEstimateLink')}
            </Text>
          </View>
        )}

        <View style={[styles.field, { marginBottom: 6 }]}>
          <Text style={styles.label}>{t('newCalc.dependentsLabel')}</Text>
          <Stepper value={dependents} onChange={setDependents} label={t('newCalc.dependentsA11y')} />
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Button title={t('newCalc.submit')} onPress={handleCalculate} disabled={!canCalculate} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.paper },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
  },
  back: { fontSize: 26, color: colors.inkSoft },
  title: { ...typography.h2 },
  content: { paddingHorizontal: spacing.xl, paddingBottom: 20 },
  field: { marginBottom: spacing.lg },
  label: { fontSize: 12, fontWeight: '700', color: colors.inkSoft, marginBottom: spacing.sm },
  input: {
    backgroundColor: '#FAFBFC',
    borderWidth: 1.5,
    borderColor: colors.line,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 14.5,
    fontWeight: '600',
    color: colors.ink,
    textAlign: 'right',
  },
  ghostLink: { fontSize: 12, fontWeight: '700', color: colors.inkSoft, marginTop: 6, textAlign: 'right' },
  error: { color: colors.red, fontSize: 12.5, fontWeight: '700', marginBottom: spacing.md },
  warning: { color: colors.goldDeep, fontSize: 12.5, fontWeight: '700', marginBottom: spacing.md },
  footer: { padding: spacing.xl, paddingBottom: spacing.xxl },
});
