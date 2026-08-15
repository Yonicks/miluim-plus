import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { format, parseISO } from 'date-fns';
import { Stint } from './storage';

/**
 * Premium feature: render a clean one-page summary and open the native
 * share sheet — for handing to an employer or accountant.
 */
export async function shareStintSummary(stint: Stint): Promise<void> {
  try {
    const html = buildSummaryHtml(stint);
    const { uri } = await Print.printToFileAsync({ html });
    const available = await Sharing.isAvailableAsync();
    if (available) {
      await Sharing.shareAsync(uri, { mimeType: 'application/pdf', dialogTitle: 'שיתוף סיכום מילואים' });
    }
  } catch (e) {
    // Degrade gracefully — never crash the app over a failed export.
    console.warn('[export] failed to generate/share PDF', e);
  }
}

function buildSummaryHtml(stint: Stint): string {
  const dateRange = `${format(parseISO(stint.startDateISO), 'dd.MM.yyyy')} – ${format(
    parseISO(stint.endDateISO),
    'dd.MM.yyyy'
  )}`;
  const rows = stint.breakdown
    .map((b) => `<tr><td>${b.label}</td><td style="text-align:left">${b.amount.toLocaleString('he-IL')}</td></tr>`)
    .join('');

  return `
  <html dir="rtl" lang="he">
    <head><meta charset="utf-8" /></head>
    <body style="font-family: -apple-system, Arial, sans-serif; padding: 32px; color:#141B2A;">
      <h1 style="font-size:22px;">סיכום תגמול מילואים</h1>
      <p style="color:#5C6879;">תקופת שירות: ${dateRange} (${stint.serviceDays} ימים)</p>
      <h2 style="font-size:32px; margin: 24px 0 4px;">₪${Math.round(stint.totalNIS).toLocaleString('he-IL')}</h2>
      <p style="color:#5C6879; font-size:12px; margin-bottom:24px;">הערכה בלבד — כפוף לאישור המוסד לביטוח לאומי</p>
      <table style="width:100%; border-collapse:collapse;">${rows}</table>
      <p style="color:#98A2B3; font-size:10px; margin-top:40px;">נוצר באמצעות Miluim+ · כלי הערכה עצמאי, אינו קשור לביטוח הלאומי או לצה"ל</p>
    </body>
  </html>`;
}
