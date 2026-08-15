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

const EMPLOYMENT_OPTIONS: { value: EmploymentStatus; label: string }[] = [
  { value: 'employed', label: 'שכיר' },
  { value: 'self_employed', label: 'עצמאי' },
  { value: 'student', label: 'סטודנט' },
  { value: 'other', label: 'אחר' },
];

export default function NewCalculation() {
  const router = useRouter();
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

  const needsIncome = status === 'employed' || status === 'self_employed';
  const parsedIncome = income ? Number(income.replace(/[^\d.]/g, '')) : null;
  const canCalculate = serviceDays > 0 && (!needsIncome || useEstimate || (parsedIncome && parsedIncome > 0));

  function handleCalculate() {
    if (serviceDays <= 0) {
      setError('תאריך הסיום חייב להיות אחרי תאריך ההתחלה');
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
        <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="חזרה" hitSlop={12}>
          <Text style={styles.back}>›</Text>
        </Pressable>
        <Text style={styles.title}>חישוב חדש</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <DateField label="תאריך תחילת השירות" value={startDate} onChange={setStartDate} />
        <DateField label="תאריך סיום (משוער)" value={endDate} onChange={setEndDate} minimumDate={startDate} />
        {error && <Text style={styles.error}>{error}</Text>}

        <View style={styles.field}>
          <Text style={styles.label}>סטטוס תעסוקתי</Text>
          <SegmentedControl value={status} onChange={setStatus} options={EMPLOYMENT_OPTIONS} />
        </View>

        {needsIncome && (
          <View style={styles.field}>
            <Text style={styles.label}>הכנסה חודשית ממוצעת</Text>
            {!useEstimate ? (
              <TextInput
                style={styles.input}
                value={income}
                onChangeText={setIncome}
                placeholder="₪ 0"
                keyboardType="numeric"
                accessibilityLabel="הכנסה חודשית ממוצעת בשקלים"
              />
            ) : (
              <View style={styles.input}>
                <Text style={{ color: colors.inkSoft }}>נשתמש בהערכת התגמול המינימלי</Text>
              </View>
            )}
            <Text style={styles.ghostLink} onPress={() => setUseEstimate((v) => !v)}>
              {useEstimate ? 'הזנת הכנסה מדויקת ←' : 'לא בטוח/ה? השתמשו בהערכה ←'}
            </Text>
          </View>
        )}

        <View style={[styles.field, { marginBottom: 6 }]}>
          <Text style={styles.label}>מספר ילדים / תלויים</Text>
          <Stepper value={dependents} onChange={setDependents} label="תלויים" />
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Button title="חשבו עכשיו" onPress={handleCalculate} disabled={!canCalculate} />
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
  footer: { padding: spacing.xl, paddingBottom: spacing.xxl },
});
