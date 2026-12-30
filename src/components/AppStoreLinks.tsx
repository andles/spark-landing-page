import { Apple, Play, ShoppingBag, type LucideIcon } from 'lucide-react';
import { allAppStores, mobileAppStores, type AppStoreName } from '../content/appStores';

const storeIcons: Record<AppStoreName, LucideIcon> = {
  app_store: Apple,
  google_play: Play,
  shopify: ShoppingBag,
};

/**
 * Buttons to Spark's store listings. `buttons` is the full size for the
 * mobile page hero and shows the mobile app's two stores; `compact` fits the
 * footer and adds the Shopify App Store.
 */
export function AppStoreLinks({ variant = 'buttons', className = '' }: { variant?: 'buttons' | 'compact'; className?: string }) {
  const compact = variant === 'compact';
  return (
    <nav aria-label={compact ? 'Spark Inventory app store listings' : 'Get the Spark Inventory mobile app'} className={`flex flex-wrap gap-2 ${className}`}>
      {(compact ? allAppStores : mobileAppStores).map(({ store, href, label, action }) => {
        const Icon = storeIcons[store];
        return (
          <a
            key={store}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${action} ${label} (opens in a new tab)`}
            className={
              compact
                ? 'inline-flex h-9 items-center gap-2 rounded-full border border-white/10 px-3.5 text-xs font-medium text-white/70 transition-colors hover:border-cyan-300/40 hover:bg-white/5 hover:text-cyan-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-300'
                : 'inline-flex h-12 items-center gap-3 rounded-xl border border-white/15 bg-black px-4 text-white transition-colors hover:border-cyan-300/50 hover:bg-white/[0.06] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-300'
            }
          >
            <Icon className={compact ? 'h-3.5 w-3.5' : 'h-5 w-5'} aria-hidden="true" focusable="false" />
            {compact ? (
              label
            ) : (
              <span className="flex flex-col text-left leading-tight">
                <span className="text-[10px] text-white/60">{action}</span>
                <span className="text-sm font-semibold">{label}</span>
              </span>
            )}
          </a>
        );
      })}
    </nav>
  );
}
