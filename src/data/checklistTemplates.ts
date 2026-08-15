import { ChecklistItem } from '../lib/storage';

/**
 * Static per-stint checklist. Corrected per Night-1 research: the personal
 * claim is form בל/502, and טופס 3010 is the EMPLOYER certification
 * attached to it — not a standalone filing.
 *
 * TODO before shipping: confirm the exact filing deadline after discharge
 * directly on the בל/502 form page (blocked from automated fetch during
 * research) and fill in `dueDateISO` computation accordingly.
 */
export function buildChecklistForStint(endDateISO: string): ChecklistItem[] {
  return [
    {
      id: 'employer-cert-3010',
      label: 'קבלת אישור מעסיק על תקופת השירות (טופס 3010)',
      done: false,
    },
    {
      id: 'personal-claim-502',
      label: 'הגשת תביעה אישית לתגמולי מילואים (טופס בל/502) — יש לצרף את טופס 3010',
      done: false,
      // dueDateISO intentionally left unset until the exact deadline is verified.
    },
    {
      id: 'verify-mybituach',
      label: 'בדיקת סטטוס התביעה באזור האישי באתר הביטוח הלאומי',
      done: false,
    },
    {
      id: 'payslip-update',
      label: 'עדכון תלוש השכר מול הנהלת החשבונות / המעסיק',
      done: false,
    },
  ];
}
