// Spark Inventory's public app store listings, linked from the mobile page,
// the Shopify page and the footer, and listed in the JSON-LD.
//
// Checked live 2026-12-29:
// - App Store: "Spark Inventory" by Spark Inventory, Inc. (iPhone and iPad).
// - Google Play: "Spark Inventory", package com.sparkinventory.app.
// - Shopify App Store: the "Spark Inventory" app. Its URL keeps the slug of
//   the app's earlier name, Spark Pickup, which is why it reads spark-pickup.

export const APP_STORE_URL = 'https://apps.apple.com/us/app/spark-inventory/id6759991813';
export const GOOGLE_PLAY_URL = 'https://play.google.com/store/apps/details?id=com.sparkinventory.app';
export const SHOPIFY_APP_URL = 'https://apps.shopify.com/spark-pickup';

export type AppStoreName = 'app_store' | 'google_play' | 'shopify';

/** The mobile app's two store listings, in the order the site shows them. */
export const mobileAppStores = [
  { store: 'app_store', href: APP_STORE_URL, label: 'App Store', action: 'Download on the' },
  { store: 'google_play', href: GOOGLE_PLAY_URL, label: 'Google Play', action: 'Get it on' },
] as const satisfies ReadonlyArray<{ store: AppStoreName; href: string; label: string; action: string }>;

/** Every listing, for the footer: the mobile app plus the Shopify app. */
export const allAppStores = [
  ...mobileAppStores,
  { store: 'shopify', href: SHOPIFY_APP_URL, label: 'Shopify App Store', action: 'Install from the' },
] as const satisfies ReadonlyArray<{ store: AppStoreName; href: string; label: string; action: string }>;

/** Which listing a URL is, so clicks on any store link are counted the same way. */
export function appStoreForUrl(url: URL): AppStoreName | undefined {
  if (url.hostname === 'apps.apple.com' && url.pathname.endsWith('/id6759991813')) return 'app_store';
  if (url.hostname === 'play.google.com' && url.searchParams.get('id') === 'com.sparkinventory.app') return 'google_play';
  if (url.hostname === 'apps.shopify.com' && url.pathname.replace(/\/$/, '') === '/spark-pickup') return 'shopify';
  return undefined;
}
