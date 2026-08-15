/**
 * TODO(AdMob): functional stub. Swap for `react-native-google-mobile-ads`
 * once you have real AdMob ad unit IDs — that requires an AdMob account and
 * a native build (ads won't render in this sandbox or in Expo Go).
 *
 * Placement rules (do not change without re-checking the product spec):
 *   - Banner: Results screen only.
 *   - Rewarded: unlocks the breakdown on Results, user-initiated only.
 *   - Interstitial: once per session, only on History -> New Calculation nav.
 */

let interstitialShownThisSession = false;

export function shouldShowHistoryInterstitial(): boolean {
  if (interstitialShownThisSession) return false;
  interstitialShownThisSession = true;
  return true;
}

export async function showRewardedAd(): Promise<{ rewardEarned: boolean }> {
  // TODO(AdMob): RewardedAd.createForAdRequest(...).load()/.show()
  return { rewardEarned: true };
}
