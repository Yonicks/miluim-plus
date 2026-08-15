import { getIsPremium, setIsPremium } from './storage';

/**
 * TODO(RevenueCat): this is a functional stub so the rest of the app (upsell
 * flows, premium-gated UI) can be built and tested now. Swap the two
 * functions below for real `react-native-purchases` calls once you have a
 * RevenueCat project + App Store Connect / Play Console in-app product set up
 * — that setup needs real store accounts, which this sandbox doesn't have.
 *
 *   import Purchases from 'react-native-purchases';
 *   Purchases.configure({ apiKey: ... });
 *   const { customerInfo } = await Purchases.purchasePackage(removeAdsPackage);
 *   const isPremium = customerInfo.entitlements.active['premium'] !== undefined;
 */
export async function purchaseRemoveAds(): Promise<boolean> {
  // Simulated purchase — flips the local flag immediately.
  await setIsPremium(true);
  return true;
}

export async function restorePurchases(): Promise<boolean> {
  // TODO(RevenueCat): call Purchases.restorePurchases() and re-derive isPremium
  // from customerInfo.entitlements instead of trusting local storage alone.
  return getIsPremium();
}
