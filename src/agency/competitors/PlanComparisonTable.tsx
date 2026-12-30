import { Link } from 'react-router-dom';
import ScrollReveal from '../ScrollReveal';
import { alternativeOptions, checkedDates, type AlternativeKey } from './alternativesData';

// Published pricing, user limits and buying-plan depth for a set of tools, one
// row each, from the sourced facts in alternativesData.ts. Shared by the buying
// guides (/small-business-inventory-software/, /cloud-inventory-management-software/)
// so a price change is made once and every page shows it.
export default function PlanComparisonTable({ tools }: { tools: readonly AlternativeKey[] }) {
  return (
    <>
      <ScrollReveal className="mt-10 overflow-hidden rounded-2xl border border-white/[0.08]">
        <div className="hidden grid-cols-[1fr_1.6fr_1.2fr_1.6fr] gap-6 border-b border-white/[0.08] bg-white/[0.03] px-6 py-3 font-mono text-[10px] uppercase tracking-[0.14em] text-white/45 md:grid">
          <span>Tool</span><span>Pricing</span><span>Users</span><span>Buying plan</span>
        </div>
        {tools.map((key) => {
          const option = alternativeOptions[key];
          const isSpark = key === 'spark';
          return (
            <div key={key} className={`grid gap-3 border-b border-white/[0.06] px-6 py-5 last:border-b-0 md:grid-cols-[1fr_1.6fr_1.2fr_1.6fr] md:gap-6 ${isSpark ? 'bg-cyan-300/[0.06]' : ''}`}>
              <div>
                <p className={`font-semibold ${isSpark ? 'text-cyan-100' : 'text-white'}`}>{option.name}</p>
                {option.comparisonHref && (
                  <Link to={option.comparisonHref} className="mt-1 inline-block text-xs text-cyan-300 hover:text-white">
                    {option.name.replace(' Inventory', '')} alternatives
                  </Link>
                )}
              </div>
              {([['Pricing', option.pricing], ['Users', option.users], ['Buying plan', option.planning]] as const).map(([label, value]) => (
                <div key={label}>
                  <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-white/35 md:hidden">{label}</p>
                  <p className="text-sm leading-6 text-[#aeb6c3]">{value}</p>
                </div>
              ))}
            </div>
          );
        })}
      </ScrollReveal>
      <p className="mt-5 text-xs leading-6 text-[#7f8999]">
        Spark Inventory publishes this comparison. Details for the other tools come from each vendor’s public pricing page, checked {checkedDates(tools)}. Prices and plans can change, so confirm with the vendor before you buy.
      </p>
    </>
  );
}
