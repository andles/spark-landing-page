import ScrollReveal from "./ScrollReveal";
import { SocialLinks } from "../components/SocialLinks";
import { PrivacyChoicesButton } from "../components/PrivacyChoicesButton";

export default function AgencyFooter() {
  return (
    <footer className="py-16 bg-[#06080d] border-t border-white/[0.06]">
      <div className="max-w-[1280px] mx-auto px-6 md:px-8 lg:px-12">
        <ScrollReveal>
          <div className="grid grid-cols-1 md:grid-cols-[320px_1fr] gap-12 lg:gap-20">
            {/* Left: brand block */}
            <div>
              <a href="/" className="flex items-center gap-2.5 mb-4">
                <img src="/spark-logo-light.png" alt="Spark Inventory" width="514" height="70" decoding="async" className="w-[220px] max-w-full h-auto" />
              </a>
              <p className="text-white/60 text-sm leading-relaxed mb-6">
                AI inventory management for multichannel<br />product businesses and inventory operators.
              </p>
              <a href="/contact/" className="inline-flex text-sm font-medium text-cyan-300 hover:text-cyan-200 transition-colors">Talk to the Spark team →</a>
              <SocialLinks />
            </div>

            {/* Right: nav columns */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
              <div>
                <h4 className="text-white text-sm font-semibold mb-4">Product</h4>
                <ul className="space-y-2.5">
                  {[
                    { label: "Pricing", href: "/pricing/" },
                    { label: "All Features", href: "/features/" },
                    { label: "Inventory Management", href: "/features/inventory/" },
                    { label: "Purchasing & POs", href: "/features/purchasing/" },
                    { label: "Sales & Invoicing", href: "/features/sales/" },
                    { label: "Warehouse Management", href: "/features/warehousing/" },
                    { label: "Mobile App", href: "/features/mobile/" },
                    { label: "Signals & Automation", href: "/features/signals-automation/" },
                    { label: "Text with Sparki", href: "/text-with-sparki/" },
                    { label: "Wholesale & Suppliers", href: "/features/wholesale-suppliers/" },
                    { label: "Integrations", href: "/integrations/" },
                    { label: "Manufacturing & BOM", href: "/features/manufacturing/" },
                    { label: "QuickBooks & Accounting", href: "/features/accounting/" },
                    { label: "AI Tools & Automation", href: "/features/tools-services/" },
                  ].map((item) => (
                    <li key={item.href}><a href={item.href} className="text-white/60 text-sm hover:text-white transition-colors duration-200">{item.label}</a></li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="text-white text-sm font-semibold mb-4">Solutions</h4>
                <ul className="space-y-2.5">
                  <li><a href="/small-business-inventory-software/" className="text-white/60 text-sm hover:text-white transition-colors duration-200">Small Business Inventory</a></li>
                  <li><a href="/ai-inventory-management/" className="text-white/60 text-sm hover:text-white transition-colors duration-200">AI Inventory Management</a></li>
                  <li><a href="/chatgpt-inventory-management/" className="text-white/60 text-sm hover:text-white transition-colors duration-200">Spark in ChatGPT &amp; Claude</a></li>
                  <li><a href="/reduce-stockouts-overstock/" className="text-white/60 text-sm hover:text-white transition-colors duration-200">Reduce Stockouts</a></li>
                  <li><a href="/3pl/" className="text-white/60 text-sm hover:text-white transition-colors duration-200">Inventory for 3PLs</a></li>
                  <li><a href="/in-store-pickup/" className="text-white/60 text-sm hover:text-white transition-colors duration-200">In-Store Pickup</a></li>
                  <li><a href="/charity-retail/" className="text-white/60 text-sm hover:text-white transition-colors duration-200">Charity Retail</a></li>
                  <li><a href="/accountants/" className="text-white/60 text-sm hover:text-white transition-colors duration-200">For Accountants</a></li>
                  <li><a href="/shopify-inventory-management/" className="text-white/60 text-sm hover:text-white transition-colors duration-200">Shopify Inventory</a></li>
                  <li><a href="/fishbowl-alternative/" className="text-white/60 text-sm hover:text-white transition-colors duration-200">Fishbowl Alternative</a></li>
                  <li><a href="/cin7-alternative/" className="text-white/60 text-sm hover:text-white transition-colors duration-200">Cin7 Alternative</a></li>
                  <li><a href="/zoho-inventory-alternative/" className="text-white/60 text-sm hover:text-white transition-colors duration-200">Zoho Inventory Alternative</a></li>
                  <li><a href="/inflow-alternative/" className="text-white/60 text-sm hover:text-white transition-colors duration-200">inFlow Alternative</a></li>
                  <li><a href="/linnworks-alternative/" className="text-white/60 text-sm hover:text-white transition-colors duration-200">Linnworks Alternative</a></li>
                  <li><a href="/shopify-stocky-alternative/" className="text-white/60 text-sm hover:text-white transition-colors duration-200">Shopify Stocky Alternative</a></li>
                </ul>
              </div>
              <div>
                <h4 className="text-white text-sm font-semibold mb-4">Company</h4>
                <ul className="space-y-2.5">
                  <li><a href="/contact/" className="text-white/60 text-sm hover:text-white transition-colors duration-200">Contact</a></li>
                  <li><a href="/about/" className="text-white/60 text-sm hover:text-white transition-colors duration-200">About Spark</a></li>
                  <li><a href="/blog/" className="text-white/60 text-sm hover:text-white transition-colors duration-200">Blog</a></li>
                  <li><a href="/what-is-inventory-management/" className="text-white/60 text-sm hover:text-white transition-colors duration-200">Inventory Guide</a></li>
                  <li><a href="/reorder-point-calculator/" className="text-white/60 text-sm hover:text-white transition-colors duration-200">Reorder Point Calculator</a></li>
                  <li><a href="/safety-stock-calculator/" className="text-white/60 text-sm hover:text-white transition-colors duration-200">Safety Stock Calculator</a></li>
                  <li><a href="/eoq-calculator/" className="text-white/60 text-sm hover:text-white transition-colors duration-200">EOQ Calculator</a></li>
                  <li><a href="/inventory-turnover-calculator/" className="text-white/60 text-sm hover:text-white transition-colors duration-200">Inventory Turnover Calculator</a></li>
                  <li><a href="/days-inventory-outstanding-calculator/" className="text-white/60 text-sm hover:text-white transition-colors duration-200">Days Inventory Outstanding Calculator</a></li>
                  <li><a href="/fifo-lifo-calculator/" className="text-white/60 text-sm hover:text-white transition-colors duration-200">FIFO and LIFO Calculator</a></li>
                  <li><a href="/upc-barcode-generator/" className="text-white/60 text-sm hover:text-white transition-colors duration-200">UPC Barcode Generator</a></li>
                  <li><a href="/sell-through-rate-calculator/" className="text-white/60 text-sm hover:text-white transition-colors duration-200">Sell-Through Rate Calculator</a></li>
                  <li><a href="/weeks-of-supply-calculator/" className="text-white/60 text-sm hover:text-white transition-colors duration-200">Weeks of Supply Calculator</a></li>
                  <li><a href="/markup-calculator/" className="text-white/60 text-sm hover:text-white transition-colors duration-200">Markup Calculator</a></li>
                  <li><a href="/ending-inventory-calculator/" className="text-white/60 text-sm hover:text-white transition-colors duration-200">Ending Inventory Calculator</a></li>
                  <li><a href="/landed-cost-calculator/" className="text-white/60 text-sm hover:text-white transition-colors duration-200">Landed Cost Calculator</a></li>
                  <li><a href="/gmroi-calculator/" className="text-white/60 text-sm hover:text-white transition-colors duration-200">GMROI Calculator</a></li>
                  <li><a href="/inventory-carrying-cost-calculator/" className="text-white/60 text-sm hover:text-white transition-colors duration-200">Carrying Cost Calculator</a></li>
                  <li><a href="/inventory-shrinkage-calculator/" className="text-white/60 text-sm hover:text-white transition-colors duration-200">Shrinkage Calculator</a></li>
                  <li><a href="/lead-time-calculator/" className="text-white/60 text-sm hover:text-white transition-colors duration-200">Lead Time Calculator</a></li>
                  <li><a href="/fill-rate-calculator/" className="text-white/60 text-sm hover:text-white transition-colors duration-200">Fill Rate Calculator</a></li>
                  <li><a href="/stock-to-sales-ratio-calculator/" className="text-white/60 text-sm hover:text-white transition-colors duration-200">Stock to Sales Ratio Calculator</a></li>
                  <li><a href="/inventory-write-off-calculator/" className="text-white/60 text-sm hover:text-white transition-colors duration-200">Inventory Write-Off Calculator</a></li>
                  <li><a href="/purchase-order-template/" className="text-white/60 text-sm hover:text-white transition-colors duration-200">Purchase Order Template</a></li>
                  <li><a href="/inventory-template/" className="text-white/60 text-sm hover:text-white transition-colors duration-200">Inventory Template</a></li>
                  <li><a href="/bill-of-materials-template/" className="text-white/60 text-sm hover:text-white transition-colors duration-200">Bill of Materials Template</a></li>
                  <li><a href="/packing-slip-template/" className="text-white/60 text-sm hover:text-white transition-colors duration-200">Packing Slip Template</a></li>
                  <li><a href="/sales-order-template/" className="text-white/60 text-sm hover:text-white transition-colors duration-200">Sales Order Template</a></li>
                  <li><a href="/goods-received-note-template/" className="text-white/60 text-sm hover:text-white transition-colors duration-200">Goods Received Note Template</a></li>
                  <li><a href="/cycle-counting/" className="text-white/60 text-sm hover:text-white transition-colors duration-200">Cycle Counting</a></li>
                  <li><a href="/research/stockouts-hidden-demand/" className="text-white/60 text-sm hover:text-white transition-colors duration-200">Stockout Research</a></li>
                  <li><a href="/partners/" className="text-white/60 text-sm hover:text-white transition-colors duration-200">Partners</a></li>
                  <li><a href="/#faq" className="text-white/60 text-sm hover:text-white transition-colors duration-200">FAQ</a></li>
                  <li><a href="/support/" className="text-white/60 text-sm hover:text-white transition-colors duration-200">Support</a></li>
                  <li><a href="/sitemap/" className="text-white/60 text-sm hover:text-white transition-colors duration-200">Sitemap</a></li>
                </ul>
              </div>
              <div>
                <h4 className="text-white text-sm font-semibold mb-4">Legal</h4>
                <ul className="space-y-2.5">
                  {[
                    { label: "Privacy Policy", href: "/privacy-policy/" },
                    { label: "Terms of Service", href: "/terms-of-service/" },
                    { label: "App Privacy Details", href: "/app-privacy/" },
                    { label: "Google Play - Data Safety", href: "/data-safety/" },
                    { label: "EULA", href: "/eula/" },
                    { label: "SMS Program", href: "/sms-program/" },
                    { label: "Support", href: "/support/" },
                    { label: "Delete Account", href: "/delete-account/" },
                  ].map((item) => (
                    <li key={item.href}>
                      <a href={item.href} className="text-white/60 text-sm hover:text-white transition-colors duration-200">
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </ScrollReveal>

        <ScrollReveal delay={0.2}>
          <div className="border-t border-white/[0.06] mt-12 pt-8">
            <p className="text-white text-sm text-center">&copy; 2026 Spark Inventory, Inc. All rights reserved. 2880 North 840 East Street, Provo, UT 84604</p>
          </div>
        </ScrollReveal>
      </div>
    <PrivacyChoicesButton />
    </footer>
  );
}
