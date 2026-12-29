import ScrollReveal from "./ScrollReveal";
import { SocialLinks } from "../components/SocialLinks";
import { AppStoreLinks } from "../components/AppStoreLinks";
import { PrivacyChoicesButton } from "../components/PrivacyChoicesButton";
import { featuredTools } from "../content/freeTools";

export default function AgencyFooter() {
  return (
    <footer className="py-16 bg-[#06080d] border-t border-white/[0.06]">
      <div className="max-w-[1280px] mx-auto px-6 md:px-8 lg:px-12">
        <ScrollReveal>
          <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-12 lg:gap-16">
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
              <AppStoreLinks variant="compact" className="mt-4" />
            </div>

            {/* Right: nav columns */}
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-x-8 gap-y-10">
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
                <h4 className="text-white text-sm font-semibold mb-4">Free tools</h4>
                <ul className="space-y-2.5">
                  {featuredTools.map((tool) => (
                    <li key={tool.href}>
                      <a href={tool.href} className="text-white/60 text-sm hover:text-white transition-colors duration-200">
                        {tool.footerLabel ?? tool.label}
                      </a>
                    </li>
                  ))}
                  <li>
                    <a href="/tools/" className="text-sm font-medium text-cyan-300 hover:text-cyan-200 transition-colors duration-200">
                      See all free tools →
                    </a>
                  </li>
                </ul>
              </div>
              <div>
                <h4 className="text-white text-sm font-semibold mb-4">Company</h4>
                <ul className="space-y-2.5">
                  {[
                    { label: "About Spark", href: "/about/" },
                    { label: "Contact", href: "/contact/" },
                    { label: "Blog", href: "/blog/" },
                    { label: "Inventory Guide", href: "/what-is-inventory-management/" },
                    { label: "Stockout Research", href: "/research/stockouts-hidden-demand/" },
                    { label: "Partners", href: "/partners/" },
                    { label: "FAQ", href: "/#faq" },
                    { label: "Sitemap", href: "/sitemap/" },
                  ].map((item) => (
                    <li key={item.href}>
                      <a href={item.href} className="text-white/60 text-sm hover:text-white transition-colors duration-200">
                        {item.label}
                      </a>
                    </li>
                  ))}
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
