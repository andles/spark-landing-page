import { useState, useEffect } from "react";
import BookACallButton from "./BookACallButton";
import { useCtaLinks } from "./ctaLinks";

const productLinks = [
  { href: "/features/", label: "All product features", description: "See the complete Spark platform" },
  { href: "/what-is-inventory-management/", label: "Inventory guide", description: "Learn the operating model and metrics" },
  { href: "/reorder-point-calculator/", label: "Reorder point calculator", description: "Free tool: reorder point and safety stock" },
  { href: "/safety-stock-calculator/", label: "Safety stock calculator", description: "Free tool: service level and Z score" },
  { href: "/eoq-calculator/", label: "EOQ calculator", description: "Free tool: economic order quantity" },
  { href: "/inventory-turnover-calculator/", label: "Inventory turnover calculator", description: "Free tool: turnover ratio and days in inventory" },
  { href: "/days-inventory-outstanding-calculator/", label: "Days inventory outstanding", description: "Free tool: DIO and cash conversion cycle" },
  { href: "/fifo-lifo-calculator/", label: "FIFO and LIFO calculator", description: "Free tool: FIFO, LIFO and average cost" },
  { href: "/upc-barcode-generator/", label: "UPC barcode generator", description: "Free UPC-A and EAN-13 barcodes" },
  { href: "/sell-through-rate-calculator/", label: "Sell-through rate calculator", description: "Free tool: sell-through rate and weeks to sell out" },
  { href: "/weeks-of-supply-calculator/", label: "Weeks of supply calculator", description: "Free tool: weeks and days of supply" },
  { href: "/markup-calculator/", label: "Markup calculator", description: "Free tool: price, markup and margin" },
  { href: "/ending-inventory-calculator/", label: "Ending inventory calculator", description: "Free tool: ending inventory, COGS and average" },
  { href: "/landed-cost-calculator/", label: "Landed cost calculator", description: "Free tool: freight, duty and cost per unit" },
  { href: "/gmroi-calculator/", label: "GMROI calculator", description: "Free tool: gross margin return on inventory" },
  { href: "/inventory-carrying-cost-calculator/", label: "Carrying cost calculator", description: "Free tool: carrying cost rate and holding cost" },
  { href: "/inventory-shrinkage-calculator/", label: "Shrinkage calculator", description: "Free tool: shrinkage and shrinkage rate" },
  { href: "/lead-time-calculator/", label: "Lead time calculator", description: "Free tool: lead time, lead time demand, arrival" },
  { href: "/fill-rate-calculator/", label: "Fill rate calculator", description: "Free tool: unit, line and order fill rate" },
  { href: "/stock-to-sales-ratio-calculator/", label: "Stock to sales ratio", description: "Free tool: stock-to-sales and inventory-to-sales" },
  { href: "/inventory-write-off-calculator/", label: "Inventory write-off", description: "Free tool: write-off, write-down and journal entry" },
  { href: "/purchase-order-template/", label: "Purchase order template", description: "Free Excel and PDF PO template" },
  { href: "/inventory-template/", label: "Inventory template", description: "Free Excel and Google Sheets inventory list" },
  { href: "/bill-of-materials-template/", label: "Bill of materials template", description: "Free Excel BOM with cost per unit" },
  { href: "/packing-slip-template/", label: "Packing slip template", description: "Free Excel and PDF packing slip" },
  { href: "/sales-order-template/", label: "Sales order template", description: "Free Excel and PDF sales order" },
  { href: "/goods-received-note-template/", label: "Goods received note", description: "Free Excel and PDF GRN template" },
  { href: "/cycle-counting/", label: "Cycle counting", description: "Guide and free cycle count planner" },
  { href: "/features/inventory/", label: "Inventory", description: "SKUs, stock, locations, and control" },
  { href: "/features/purchasing/", label: "Purchasing", description: "Planning, POs, suppliers, and receiving" },
  { href: "/features/sales/", label: "Sales", description: "Orders, invoices, customers, and returns" },
  { href: "/features/wholesale-suppliers/", label: "Wholesale & Suppliers", description: "B2B store, vendor portal, and EDI" },
  { href: "/features/manufacturing/", label: "Manufacturing", description: "BOMs, materials, and production" },
  { href: "/kitting-inventory/", label: "Kitting", description: "Kits, bundles, and their components" },
  { href: "/features/warehousing/", label: "Warehousing", description: "Bins, transfers, picking, and counts" },
  { href: "/features/mobile/", label: "Mobile App", description: "Receive, pick, pack, and ship by scan" },
  { href: "/features/accounting/", label: "Accounting", description: "QuickBooks, invoices, and payments" },
  { href: "/ai-inventory-management/", label: "AI inventory management", description: "What AI does for inventory, and what to check" },
  { href: "/chatgpt-inventory-management/", label: "Spark in ChatGPT & Claude", description: "Ask what to reorder from your AI assistant" },
  { href: "/features/tools-services/", label: "Sparki & MCP", description: "Agentic onboarding and automation" },
  { href: "/features/signals-automation/", label: "Signals & Automation", description: "Proposed actions, rules, and Text with Sparki" },
  { href: "/text-with-sparki/", label: "Text with Sparki", description: "Your inventory by text message" },
];

const solutionLinks = [
  { href: "/small-business-inventory-software/", label: "Small business", description: "Free to start, unlimited users when you grow" },
  { href: "/reduce-stockouts-overstock/", label: "Reduce stockouts", description: "Explainable risk and replenishment" },
  { href: "/3pl/", label: "Inventory for 3PLs", description: "Client workspaces, price books, and runs" },
  { href: "/in-store-pickup/", label: "In-store pickup", description: "Location-aware promise and handoff" },
  { href: "/charity-retail/", label: "Charity retail", description: "Price, route, and sell every donated item" },
  { href: "/accountants/", label: "For accountants", description: "Recommend Spark to product clients" },
  { href: "/shopify-inventory-management/", label: "Shopify inventory", description: "Plan the next buy from Shopify demand" },
  { href: "/fishbowl-alternative/", label: "Fishbowl alternative", description: "A guided path out of Fishbowl" },
  { href: "/cin7-alternative/", label: "Cin7 alternative", description: "Compare planning, packaging, and fit" },
  { href: "/zoho-inventory-alternative/", label: "Zoho Inventory alternative", description: "Move beyond caps and suite gravity" },
  { href: "/inflow-alternative/", label: "inFlow alternative", description: "Planning depth beyond the reorder point" },
  { href: "/linnworks-alternative/", label: "Linnworks alternative", description: "Forecasting and reorder alerts included" },
  { href: "/shopify-stocky-alternative/", label: "Stocky alternative", description: "Keep your Stocky PO history after the shutdown" },
];

function DesktopMenu({ label, links }: { label: string; links: typeof productLinks }) {
  return (
    <div className="group relative">
      <button type="button" className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap py-5 text-sm text-[#b8bfcc] transition-colors group-hover:text-white group-focus-within:text-white" aria-haspopup="true">
        {label}
        <svg className="h-3.5 w-3.5 transition-transform group-hover:rotate-180 group-focus-within:rotate-180" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.17l3.71-3.94a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" /></svg>
      </button>
      <div className="invisible absolute left-1/2 top-[56px] w-[560px] -translate-x-1/2 translate-y-2 rounded-2xl border border-white/[0.1] bg-[#0a0d14]/[0.98] p-3 opacity-0 shadow-2xl shadow-black/50 backdrop-blur-xl transition-all duration-200 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100">
        <div className="grid grid-cols-2 gap-1">
          {links.map((link, index) => (
            <a key={link.href} href={link.href} className={`rounded-xl px-4 py-3 transition-colors hover:bg-white/[0.06] focus:bg-white/[0.06] focus:outline-none ${index === 0 && label === "Product" ? "border border-cyan-300/10 bg-cyan-300/[0.04]" : ""}`}>
              <span className="block text-sm font-semibold text-white">{link.label}</span>
              <span className="mt-1 block text-xs leading-5 text-white/40">{link.description}</span>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}

// cta="demo" swaps the header's Start Free button for a Book a Demo CTA on
// pages that sell through a pilot conversation instead of self-serve signup
// (e.g. /charity-retail). Every other page keeps the default signup CTA.
export default function AgencyHeader({ cta = "signup" }: { cta?: "signup" | "demo" }) {
  const { signupUrl, bookUrl } = useCtaLinks();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 border-b border-white/[0.05] bg-[#06080d]/[0.9] backdrop-blur-2xl transition-shadow duration-300 ${
        scrolled ? "shadow-md shadow-black/20" : "shadow-none"
      }`}
    >
      <div className="max-w-[1280px] mx-auto px-6 md:px-8 lg:px-12 h-16 flex items-center justify-between gap-6">
        {/* Logo */}
        <a href="/" className="flex shrink-0 items-center gap-2.5 whitespace-nowrap">
          <img src="/spark-logo-light.png" alt="Spark Inventory" width="514" height="70" decoding="async" className="w-[220px] max-w-full h-auto" />
        </a>

        {/* Desktop nav */}
        <nav className="hidden min-[900px]:flex items-center gap-5 2xl:gap-7">
          <DesktopMenu label="Product" links={productLinks} />
          <DesktopMenu label="Solutions" links={solutionLinks} />
          <a href="/integrations/" className="whitespace-nowrap text-sm text-[#b8bfcc] hover:text-white transition-colors duration-200">Integrations</a>
          <a href="/pricing/" className="whitespace-nowrap text-sm text-[#b8bfcc] hover:text-white transition-colors duration-200">Pricing</a>
          <a href="/blog/" className="whitespace-nowrap text-sm text-[#b8bfcc] hover:text-white transition-colors duration-200">Blog</a>
        </nav>

        {/* CTAs */}
        <div className="hidden min-[900px]:flex shrink-0 items-center gap-3">
          <a href="https://app.sparkinventory.com" className="whitespace-nowrap text-sm text-[#b8bfcc] hover:text-white transition-colors duration-200">
            Sign In
          </a>
          {cta === "demo" ? (
            <BookACallButton
              url={bookUrl}
              className="h-9 px-5 rounded-full bg-gradient-to-r from-cyan-500 to-violet-500 text-white text-sm font-semibold whitespace-nowrap hover:scale-[1.02] transition-all duration-300 inline-flex items-center"
            >
              Book a demo
            </BookACallButton>
          ) : (
            <a
              href={signupUrl}
              className="h-9 px-5 rounded-full bg-gradient-to-r from-cyan-500 to-violet-500 text-white text-sm font-semibold whitespace-nowrap hover:scale-[1.02] transition-all duration-300 inline-flex items-center"
            >
              Start Free
            </a>
          )}
        </div>

        {/* Mobile hamburger */}
        <button
          className="min-[900px]:hidden p-2 rounded-lg hover:bg-white/[0.06] transition-colors duration-200"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            {menuOpen
              ? <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              : <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            }
          </svg>
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="min-[900px]:hidden max-h-[calc(100vh-4rem)] overflow-y-auto border-t border-white/[0.06] bg-[#080b12]/[0.98] px-6 py-5 backdrop-blur-xl">
          <div className="grid grid-cols-2 gap-x-5 gap-y-2">
            <div>
              <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.14em] text-cyan-300">Product</p>
              {productLinks.map((link) => (
                <a key={link.href} href={link.href} className="block py-1.5 text-sm text-[#b8bfcc] hover:text-white" onClick={() => setMenuOpen(false)}>{link.label}</a>
              ))}
            </div>
            <div>
              <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.14em] text-violet-300">Solutions</p>
              {solutionLinks.map((link) => (
                <a key={link.href} href={link.href} className="block py-1.5 text-sm text-[#b8bfcc] hover:text-white" onClick={() => setMenuOpen(false)}>{link.label}</a>
              ))}
              <a href="/integrations/" className="mt-2 block py-1.5 text-sm text-[#b8bfcc] hover:text-white" onClick={() => setMenuOpen(false)}>Integrations</a>
              <a href="/pricing/" className="block py-1.5 text-sm text-[#b8bfcc] hover:text-white" onClick={() => setMenuOpen(false)}>Pricing</a>
              <a href="/blog/" className="block py-1.5 text-sm text-[#b8bfcc] hover:text-white" onClick={() => setMenuOpen(false)}>Blog</a>
            </div>
          </div>
          <div className="pt-2 border-t border-white/[0.06] flex flex-col gap-2">
            <a href="https://app.sparkinventory.com" className="text-sm text-[#b8bfcc] hover:text-white py-1 transition-colors">Sign In</a>
            {cta === "demo" ? (
              <BookACallButton url={bookUrl} className="h-9 px-5 rounded-full bg-gradient-to-r from-cyan-500 to-violet-500 text-white text-sm font-semibold text-center inline-flex items-center justify-center">Book a demo</BookACallButton>
            ) : (
              <a href={signupUrl} className="h-9 px-5 rounded-full bg-gradient-to-r from-cyan-500 to-violet-500 text-white text-sm font-semibold text-center inline-flex items-center justify-center">Start Free</a>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
