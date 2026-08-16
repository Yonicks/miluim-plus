import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { I18nManager } from 'react-native';
import { getLanguage, setLanguage as persistLanguage } from './storage';

export type Language = 'he' | 'en';

const RTL_LANGUAGES: Language[] = ['he'];

type Dict = Record<string, string>;

const he: Dict = {
  'onboarding.title': 'Miluim+',
  'onboarding.iconText': 'מ+',
  'onboarding.pitch': 'דעו תוך דקה כמה מגיע לכם על תקופת המילואים — בלי הרשמה, בלי חשבון.',
  'onboarding.disclaimer':
    'זהו כלי הערכה עצמאי ואינו קשור למוסד לביטוח לאומי או לצה"ל. יש לאמת נתונים סופיים מול הביטוח הלאומי.',
  'onboarding.continue': 'המשך',
  'onboarding.restartNotice': 'שינוי כיוון התצוגה (עברית/אנגלית) ישתקף במלואו לאחר הפעלה מחדש של האפליקציה.',

  'lang.he': 'עברית',
  'lang.en': 'English',

  'tabs.home': 'בית',
  'tabs.history': 'היסטוריה',
  'tabs.settings': 'הגדרות',

  'common.back': 'חזרה',
  'common.cancel': 'ביטול',
  'common.close': 'סגור',
  'common.daysCount': '{{count}} ימים',

  'home.greeting': 'שלום 👋',
  'home.subtitle': 'מוכנים לחישוב הבא?',
  'home.heroTitle': 'חישוב חדש',
  'home.heroSub': 'תוך פחות מדקה, בלי הרשמה',
  'home.startCalculation': '➕ התחל חישוב',
  'home.historyTitle': 'ההיסטוריה שלי',
  'home.showAll': 'הצג הכל',

  'employment.employed': 'שכיר',
  'employment.self_employed': 'עצמאי',
  'employment.student': 'סטודנט',
  'employment.other': 'אחר',

  'newCalc.title': 'חישוב חדש',
  'newCalc.startDate': 'תאריך תחילת השירות',
  'newCalc.endDate': 'תאריך סיום (משוער)',
  'newCalc.dateError': 'תאריך הסיום חייב להיות אחרי תאריך ההתחלה',
  'newCalc.longRangeWarning': 'טווח של {{days}} ימים — ודאו שתאריך הסיום נכון לפני שממשיכים',
  'newCalc.employmentStatus': 'סטטוס תעסוקתי',
  'newCalc.incomeLabel': 'הכנסה חודשית ממוצעת',
  'newCalc.incomePlaceholder': '₪ 0',
  'newCalc.incomeA11y': 'הכנסה חודשית ממוצעת בשקלים',
  'newCalc.incomeEstimateNote': 'נשתמש בהערכת התגמול המינימלי',
  'newCalc.useEstimateLink': 'לא בטוח/ה? השתמשו בהערכה ←',
  'newCalc.useExactLink': 'הזנת הכנסה מדויקת ←',
  'newCalc.dependentsLabel': 'מספר ילדים / תלויים',
  'newCalc.dependentsA11y': 'תלויים',
  'newCalc.submit': 'חשבו עכשיו',

  'results.title': 'התוצאה שלכם',
  'results.notFound': 'לא נמצא חישוב. חזרו למסך הבית ונסו שוב.',
  'results.amountLabel': 'הערכת תגמול משוער ל-{{days}} ימי שירות',
  'results.disclaimer': 'כפוף לאישור המוסד לביטוח לאומי — הערכה בלבד',
  'results.adBannerPlaceholder': '🅐 AdMob banner slot — results screen only',
  'results.unlockBreakdown': '🔒 צפייה בפירוט המלא (פרסומת קצרה)',
  'results.rewardedAdTitle': 'פרסומת (הדמיה)',
  'results.rewardedAdBody': 'במקום זה תוצג כאן פרסומת מתוגמלת אמיתית.',
  'results.rewardedAdSimulate': 'סימולציה: צפייה הושלמה',
  'results.save': '💾 שמירת התקופה',
  'results.saved': '✔ נשמר',
  'results.savedAlertTitle': 'נשמר',
  'results.savedAlertBody': 'התקופה נשמרה בהיסטוריה שלך.',
  'results.upgradeRequiredTitle': 'שדרוג נדרש',
  'results.upgradeRequiredBody': 'בגרסה החינמית נשמרת תקופה אחת בלבד. שדרגו כדי לשמור היסטוריה ללא הגבלה.',
  'results.maybeLater': 'אולי אחר כך',
  'results.upgrade': 'שדרוג',
  'results.premiumBadge': '✦ Premium',
  'results.exportShare': 'שיתוף / ייצוא PDF',
  'results.exportPremiumTitle': 'Premium',
  'results.exportPremiumBody': 'ייצוא PDF זמין בגרסת הפרימיום.',
  'results.checklistCta': '📋 רשימת המשימות לתקופה זו',

  'breakdown.dailyRate': 'תגמול בסיס יומי',
  'breakdown.selfEmployedBonus': 'תוספת עצמאים (25%)',
  'breakdown.weeklySupplement': 'תוספת שבועית ({{days}} ימים)',
  'breakdown.totalDays': 'סה״כ ימים לתשלום',

  'history.title': 'ההיסטוריה שלי',
  'history.emptyText': 'התקופות השמורות שלכם יופיעו כאן.',
  'history.firstCalculation': 'חישוב ראשון',
  'history.upsellTitle': 'שמרו את כל התקופות שלכם',
  'history.upsellBody': 'בגרסה החינמית נשמרת תקופה אחת בלבד. שדרגו כדי לשמור היסטוריה ללא הגבלה + ייצוא PDF.',
  'history.upsellCta': 'שדרוג ב-₪14.90 · רכישה חד-פעמית',
  'history.deleteA11y': 'מחיקת תקופה',
  'history.deleteConfirmTitle': 'מחיקת תקופה',
  'history.deleteConfirmBody': 'האם למחוק את התקופה השמורה? לא ניתן לשחזר פעולה זו.',
  'history.delete': 'מחיקה',
  'stintRow.name': 'מילואים',
  'stintRow.a11y': 'תקופת מילואים, {{dateRange}}, סכום {{amount}} שקלים',

  'checklist.title': 'רשימת משימות',
  'checklist.subtitle': 'מילואים · {{days}} ימים · {{done}}/{{total}} הושלמו',
  'checklist.notFound': 'לא נמצאה תקופה שמורה.',
  'checklist.remindersOff': '🔕 תזכורות כבויות — הפעילו אותן בהגדרות',
  'checklist.remindMe': '⏰ הזכר לי',
  'checklist.reminderSet': '✓ תזכורת נקבעה',
  'checklist.reminderScheduledTitle': 'התזכורת נקבעה',
  'checklist.reminderScheduledBody': 'נזכיר לכם בעוד 3 ימים.',
  'checklist.reminderFailedTitle': 'לא ניתן לקבוע תזכורת',
  'checklist.reminderFailedBody': 'ודאו שהתראות מופעלות עבור האפליקציה בהגדרות המכשיר.',
  'checklist.item.employer-cert-3010': 'קבלת אישור מעסיק על תקופת השירות (טופס 3010)',
  'checklist.item.personal-claim-502': 'הגשת תביעה אישית לתגמולי מילואים (טופס בל/502) — יש לצרף את טופס 3010',
  'checklist.item.verify-mybituach': 'בדיקת סטטוס התביעה באזור האישי באתר הביטוח הלאומי',
  'checklist.item.payslip-update': 'עדכון תלוש השכר מול הנהלת החשבונות / המעסיק',

  'settings.title': 'הגדרות',
  'settings.freeTierTitle': 'גרסה חינמית',
  'settings.freeTierSub': 'הסירו פרסומות ופתחו היסטוריה מלאה',
  'settings.upgrade': 'שדרוג',
  'settings.upgradeThanksTitle': 'תודה!',
  'settings.upgradeThanksBody': 'הגרסה המלאה הופעלה — פרסומות הוסרו וההיסטוריה פתוחה.',
  'settings.general': 'כללי',
  'settings.language': 'שפה',
  'settings.reminders': 'תזכורות',
  'settings.shareApp': 'שיתוף האפליקציה',
  'settings.shareMessage': 'מצאתי אפליקציה שמחשבת תוך דקה כמה מגיע לך על מילואים — בלי הרשמה: Miluim+',
  'settings.infoSection': 'מידע ומקורות',
  'settings.dataSources': 'מקורות הנתונים (ביטוח לאומי)',
  'settings.privacyPolicy': 'מדיניות פרטיות',
  'settings.contact': 'צור קשר / משוב',

  'errorBoundary.title': 'משהו השתבש',
  'errorBoundary.body': 'אירעה שגיאה בלתי צפויה. הנתונים שלכם שמורים — נסו לרענן את המסך.',
  'errorBoundary.retry': 'נסו שוב',
};

const en: Dict = {
  'onboarding.title': 'Miluim+',
  'onboarding.iconText': 'M+',
  'onboarding.pitch': "Know in a minute what you're owed for your reserve duty period — no signup, no account.",
  'onboarding.disclaimer':
    'This is an independent estimation tool and is not affiliated with the National Insurance Institute or the IDF. Always verify final figures with Bituach Leumi.',
  'onboarding.continue': 'Continue',
  'onboarding.restartNotice': 'Switching layout direction (Hebrew/English) fully applies after restarting the app.',

  'lang.he': 'עברית',
  'lang.en': 'English',

  'tabs.home': 'Home',
  'tabs.history': 'History',
  'tabs.settings': 'Settings',

  'common.back': 'Back',
  'common.cancel': 'Cancel',
  'common.close': 'Close',
  'common.daysCount': '{{count}} days',

  'home.greeting': 'Hello 👋',
  'home.subtitle': 'Ready for your next calculation?',
  'home.heroTitle': 'New calculation',
  'home.heroSub': 'Under a minute, no signup',
  'home.startCalculation': '➕ Start calculation',
  'home.historyTitle': 'My history',
  'home.showAll': 'Show all',

  'employment.employed': 'Employee',
  'employment.self_employed': 'Self-employed',
  'employment.student': 'Student',
  'employment.other': 'Other',

  'newCalc.title': 'New calculation',
  'newCalc.startDate': 'Service start date',
  'newCalc.endDate': 'Estimated end date',
  'newCalc.dateError': 'End date must be after the start date',
  'newCalc.longRangeWarning': '{{days}}-day range — double check the end date before continuing',
  'newCalc.employmentStatus': 'Employment status',
  'newCalc.incomeLabel': 'Average monthly income',
  'newCalc.incomePlaceholder': '₪ 0',
  'newCalc.incomeA11y': 'Average monthly income in NIS',
  'newCalc.incomeEstimateNote': "We'll use the minimum statutory estimate",
  'newCalc.useEstimateLink': 'Not sure? Use an estimate ←',
  'newCalc.useExactLink': 'Enter exact income ←',
  'newCalc.dependentsLabel': 'Number of children / dependents',
  'newCalc.dependentsA11y': 'dependents',
  'newCalc.submit': 'Calculate now',

  'results.title': 'Your result',
  'results.notFound': 'Calculation not found. Go back to the home screen and try again.',
  'results.amountLabel': 'Estimated compensation for {{days}} service days',
  'results.disclaimer': 'Subject to National Insurance Institute approval — estimate only',
  'results.adBannerPlaceholder': '🅐 AdMob banner slot — results screen only',
  'results.unlockBreakdown': '🔒 View full breakdown (short ad)',
  'results.rewardedAdTitle': 'Ad (simulated)',
  'results.rewardedAdBody': 'A real rewarded ad would show here instead.',
  'results.rewardedAdSimulate': 'Simulate: view completed',
  'results.save': '💾 Save this period',
  'results.saved': '✔ Saved',
  'results.savedAlertTitle': 'Saved',
  'results.savedAlertBody': 'The period was saved to your history.',
  'results.upgradeRequiredTitle': 'Upgrade required',
  'results.upgradeRequiredBody': 'The free version saves only one period. Upgrade to save unlimited history.',
  'results.maybeLater': 'Maybe later',
  'results.upgrade': 'Upgrade',
  'results.premiumBadge': '✦ Premium',
  'results.exportShare': 'Share / export PDF',
  'results.exportPremiumTitle': 'Premium',
  'results.exportPremiumBody': 'PDF export is available in the premium version.',
  'results.checklistCta': '📋 Task checklist for this period',

  'breakdown.dailyRate': 'Base daily rate',
  'breakdown.selfEmployedBonus': 'Self-employed supplement (25%)',
  'breakdown.weeklySupplement': 'Weekly supplement ({{days}} days)',
  'breakdown.totalDays': 'Total payable days',

  'history.title': 'My history',
  'history.emptyText': 'Your saved periods will appear here.',
  'history.firstCalculation': 'First calculation',
  'history.upsellTitle': 'Save all your periods',
  'history.upsellBody': 'The free version saves only one period. Upgrade to save unlimited history + PDF export.',
  'history.upsellCta': 'Upgrade for ₪14.90 · one-time purchase',
  'history.deleteA11y': 'Delete period',
  'history.deleteConfirmTitle': 'Delete period',
  'history.deleteConfirmBody': 'Delete this saved period? This cannot be undone.',
  'history.delete': 'Delete',
  'stintRow.name': 'Reserve duty',
  'stintRow.a11y': 'Reserve duty period, {{dateRange}}, amount {{amount}} shekels',

  'checklist.title': 'Task checklist',
  'checklist.subtitle': 'Reserve duty · {{days}} days · {{done}}/{{total}} done',
  'checklist.notFound': 'No saved period found.',
  'checklist.remindersOff': '🔕 Reminders are off — turn them on in Settings',
  'checklist.remindMe': '⏰ Remind me',
  'checklist.reminderSet': '✓ Reminder set',
  'checklist.reminderScheduledTitle': 'Reminder set',
  'checklist.reminderScheduledBody': "We'll remind you in 3 days.",
  'checklist.reminderFailedTitle': 'Could not set a reminder',
  'checklist.reminderFailedBody': 'Make sure notifications are enabled for this app in your device settings.',
  'checklist.item.employer-cert-3010': 'Get employer certification of the service period (Form 3010)',
  'checklist.item.personal-claim-502': 'File a personal claim for reserve duty compensation (Form Bl/502) — attach Form 3010',
  'checklist.item.verify-mybituach': 'Check the claim status in your personal area on the Bituach Leumi website',
  'checklist.item.payslip-update': 'Update your payslip with payroll / your employer',

  'settings.title': 'Settings',
  'settings.freeTierTitle': 'Free version',
  'settings.freeTierSub': 'Remove ads and unlock full history',
  'settings.upgrade': 'Upgrade',
  'settings.upgradeThanksTitle': 'Thank you!',
  'settings.upgradeThanksBody': 'The full version is active — ads removed and history unlocked.',
  'settings.general': 'General',
  'settings.language': 'Language',
  'settings.reminders': 'Reminders',
  'settings.shareApp': 'Share the app',
  'settings.shareMessage': "I found an app that calculates your reserve duty pay in a minute — no signup: Miluim+",
  'settings.infoSection': 'Information & sources',
  'settings.dataSources': 'Data sources (Bituach Leumi)',
  'settings.privacyPolicy': 'Privacy policy',
  'settings.contact': 'Contact / feedback',

  'errorBoundary.title': 'Something went wrong',
  'errorBoundary.body': 'An unexpected error occurred. Your data is safe — try refreshing the screen.',
  'errorBoundary.retry': 'Try again',
};

const strings: Record<Language, Dict> = { he, en };

type Ctx = {
  language: Language;
  ready: boolean;
  t: (key: string, params?: Record<string, string | number>) => string;
  setLanguage: (lang: Language) => Promise<void>;
};

const LanguageContext = createContext<Ctx | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>('he');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => {
      const lang = await getLanguage();
      setLanguageState(lang);
      const shouldBeRTL = RTL_LANGUAGES.includes(lang);
      if (I18nManager.isRTL !== shouldBeRTL) {
        I18nManager.allowRTL(true);
        I18nManager.forceRTL(shouldBeRTL);
      }
      setReady(true);
    })();
  }, []);

  const setLanguage = useCallback(async (lang: Language) => {
    setLanguageState(lang);
    await persistLanguage(lang);
    const shouldBeRTL = RTL_LANGUAGES.includes(lang);
    if (I18nManager.isRTL !== shouldBeRTL) {
      I18nManager.allowRTL(true);
      I18nManager.forceRTL(shouldBeRTL);
    }
  }, []);

  const t = useCallback(
    (key: string, params?: Record<string, string | number>) => {
      let str = strings[language][key] ?? strings.he[key] ?? key;
      if (params) {
        for (const [k, v] of Object.entries(params)) {
          str = str.replace(`{{${k}}}`, String(v));
        }
      }
      return str;
    },
    [language]
  );

  return (
    <LanguageContext.Provider value={{ language, ready, t, setLanguage }}>{children}</LanguageContext.Provider>
  );
}

export function useI18n(): Ctx {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useI18n must be used within a LanguageProvider');
  return ctx;
}
