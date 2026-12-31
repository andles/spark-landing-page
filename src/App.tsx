import { lazy, Suspense } from 'react';
import { Navigate, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { VariantProvider } from './context/VariantContext';
import { useVariant } from './context/variant';
import { routeImports } from './routePreload';
// Include the feature in the inline styles for the prerendered first paint.
import './blog/blogUpdate.css';

// Every page, including the default homepage, is lazy-loaded so an inner-page
// visit does not download the much larger homepage experience.
const R = routeImports;
const AgencyPage = lazy(R.AgencyPage);
const LegacyHome = lazy(R.LegacyHome);
const ThreePLPage = lazy(R.ThreePLPage);
const PickupPage = lazy(R.PickupPage);
const CharityRetailPage = lazy(R.CharityRetailPage);
const AccountantsPage = lazy(R.AccountantsPage);
const BookRedirect = lazy(R.BookRedirect);
const StockoutsPage = lazy(R.StockoutsPage);
const FishbowlPage = lazy(R.FishbowlPage);
const Cin7AlternativePage = lazy(() => R.CompetitorAlternativePages().then((m) => ({ default: m.Cin7AlternativePage })));
const ZohoInventoryAlternativePage = lazy(() => R.CompetitorAlternativePages().then((m) => ({ default: m.ZohoInventoryAlternativePage })));
const InflowAlternativePage = lazy(() => R.CompetitorAlternativePages().then((m) => ({ default: m.InflowAlternativePage })));
const LinnworksAlternativePage = lazy(() => R.CompetitorAlternativePages().then((m) => ({ default: m.LinnworksAlternativePage })));
const StockyAlternativePage = lazy(() => R.CompetitorAlternativePages().then((m) => ({ default: m.StockyAlternativePage })));
const MeetingConfirmedPage = lazy(R.MeetingConfirmedPage);
const ProspectReportRoute = lazy(R.ProspectReportRoute);
const FeaturesOverviewPage = lazy(() => R.FeaturesOverviewPage().then((m) => ({ default: m.FeaturesOverviewPage })));
const InventoryPage = lazy(() => R.InventoryPage().then((m) => ({ default: m.InventoryPage })));
const PurchasingPage = lazy(() => R.PurchasingPage().then((m) => ({ default: m.PurchasingPage })));
const SalesPage = lazy(() => R.SalesPage().then((m) => ({ default: m.SalesPage })));
const ManufacturingPage = lazy(() => R.ManufacturingPage().then((m) => ({ default: m.ManufacturingPage })));
const WarehousingPage = lazy(() => R.WarehousingPage().then((m) => ({ default: m.WarehousingPage })));
const ToolsServicesPage = lazy(() => R.ToolsServicesPage().then((m) => ({ default: m.ToolsServicesPage })));
const AccountingPage = lazy(() => R.AccountingPage().then((m) => ({ default: m.AccountingPage })));
const MobilePage = lazy(() => R.MobilePage().then((m) => ({ default: m.MobilePage })));
const DemandForecastingPage = lazy(() => R.DemandForecastingPage().then((m) => ({ default: m.DemandForecastingPage })));
const TextWithSparkiPage = lazy(() => R.TextWithSparkiPage().then((m) => ({ default: m.TextWithSparkiPage })));
const SignalsAutomationPage = lazy(() => R.SignalsAutomationPage().then((m) => ({ default: m.SignalsAutomationPage })));
const WholesaleSuppliersPage = lazy(() => R.WholesaleSuppliersPage().then((m) => ({ default: m.WholesaleSuppliersPage })));
const IntegrationsPage = lazy(() => R.IntegrationsPage().then((m) => ({ default: m.IntegrationsPage })));
const ShopifyInventoryPage = lazy(() => R.ShopifyInventoryPage().then((m) => ({ default: m.ShopifyInventoryPage })));
const AiInventoryManagementPage = lazy(() => R.AiInventoryManagementPage().then((m) => ({ default: m.AiInventoryManagementPage })));
const SmallBusinessInventoryPage = lazy(() => R.SmallBusinessInventoryPage().then((m) => ({ default: m.SmallBusinessInventoryPage })));
const CloudInventoryManagementPage = lazy(() => R.CloudInventoryManagementPage().then((m) => ({ default: m.CloudInventoryManagementPage })));
const AiAssistantInventoryPage = lazy(() => R.AiAssistantInventoryPage().then((m) => ({ default: m.AiAssistantInventoryPage })));
const ChatgptAdPage = lazy(() => R.ChatgptAdPage().then((m) => ({ default: m.ChatgptAdPage })));
const PricingPage = lazy(() => R.PricingPage().then((m) => ({ default: m.PricingPage })));
const AboutPage = lazy(() => R.AboutPage().then((m) => ({ default: m.AboutPage })));
const BlogPage = lazy(R.BlogPage);
const InventoryManagementGuidePage = lazy(() => R.InventoryManagementGuidePage().then((m) => ({ default: m.InventoryManagementGuidePage })));
const ReorderPointCalculatorPage = lazy(() => R.ReorderPointCalculatorPage().then((m) => ({ default: m.ReorderPointCalculatorPage })));
const EoqCalculatorPage = lazy(() => R.EoqCalculatorPage().then((m) => ({ default: m.EoqCalculatorPage })));
const InventoryTurnoverCalculatorPage = lazy(() => R.InventoryTurnoverCalculatorPage().then((m) => ({ default: m.InventoryTurnoverCalculatorPage })));
const SafetyStockCalculatorPage = lazy(() => R.SafetyStockCalculatorPage().then((m) => ({ default: m.SafetyStockCalculatorPage })));
const SellThroughRateCalculatorPage = lazy(() => R.SellThroughRateCalculatorPage().then((m) => ({ default: m.SellThroughRateCalculatorPage })));
const WeeksOfSupplyCalculatorPage = lazy(() => R.WeeksOfSupplyCalculatorPage().then((m) => ({ default: m.WeeksOfSupplyCalculatorPage })));
const MarkupCalculatorPage = lazy(() => R.MarkupCalculatorPage().then((m) => ({ default: m.MarkupCalculatorPage })));
const ZapierIntegrationPage = lazy(() => R.ZapierIntegrationPage().then((m) => ({ default: m.ZapierIntegrationPage })));
const EndingInventoryCalculatorPage = lazy(() => R.EndingInventoryCalculatorPage().then((m) => ({ default: m.EndingInventoryCalculatorPage })));
const LandedCostCalculatorPage = lazy(() => R.LandedCostCalculatorPage().then((m) => ({ default: m.LandedCostCalculatorPage })));
const GmroiCalculatorPage = lazy(() => R.GmroiCalculatorPage().then((m) => ({ default: m.GmroiCalculatorPage })));
const InventoryCarryingCostCalculatorPage = lazy(() => R.InventoryCarryingCostCalculatorPage().then((m) => ({ default: m.InventoryCarryingCostCalculatorPage })));
const BillOfMaterialsTemplatePage = lazy(() => R.BillOfMaterialsTemplatePage().then((m) => ({ default: m.BillOfMaterialsTemplatePage })));
const InventoryShrinkageCalculatorPage = lazy(() => R.InventoryShrinkageCalculatorPage().then((m) => ({ default: m.InventoryShrinkageCalculatorPage })));
const PackingSlipTemplatePage = lazy(() => R.PackingSlipTemplatePage().then((m) => ({ default: m.PackingSlipTemplatePage })));
const LeadTimeCalculatorPage = lazy(() => R.LeadTimeCalculatorPage().then((m) => ({ default: m.LeadTimeCalculatorPage })));
const SalesOrderTemplatePage = lazy(() => R.SalesOrderTemplatePage().then((m) => ({ default: m.SalesOrderTemplatePage })));
const FillRateCalculatorPage = lazy(() => R.FillRateCalculatorPage().then((m) => ({ default: m.FillRateCalculatorPage })));
const StockToSalesRatioCalculatorPage = lazy(() => R.StockToSalesRatioCalculatorPage().then((m) => ({ default: m.StockToSalesRatioCalculatorPage })));
const UpcBarcodeGeneratorPage = lazy(() => R.UpcBarcodeGeneratorPage().then((m) => ({ default: m.UpcBarcodeGeneratorPage })));
const FifoLifoCalculatorPage = lazy(() => R.FifoLifoCalculatorPage().then((m) => ({ default: m.FifoLifoCalculatorPage })));
const DaysInventoryOutstandingCalculatorPage = lazy(() => R.DaysInventoryOutstandingCalculatorPage().then((m) => ({ default: m.DaysInventoryOutstandingCalculatorPage })));
const InventoryWriteOffCalculatorPage = lazy(() => R.InventoryWriteOffCalculatorPage().then((m) => ({ default: m.InventoryWriteOffCalculatorPage })));
const GoodsReceivedNoteTemplatePage = lazy(() => R.GoodsReceivedNoteTemplatePage().then((m) => ({ default: m.GoodsReceivedNoteTemplatePage })));
const CycleCountingPage = lazy(() => R.CycleCountingPage().then((m) => ({ default: m.CycleCountingPage })));
const InventoryTemplatePage = lazy(() => R.InventoryTemplatePage().then((m) => ({ default: m.InventoryTemplatePage })));
const PurchaseOrderTemplatePage = lazy(() => R.PurchaseOrderTemplatePage().then((m) => ({ default: m.PurchaseOrderTemplatePage })));
const KittingInventoryPage = lazy(() => R.KittingInventoryPage().then((m) => ({ default: m.KittingInventoryPage })));
const StockoutStudyPage = lazy(() => R.StockoutStudyPage().then((m) => ({ default: m.StockoutStudyPage })));
const InventoryReorderWalkthroughPage = lazy(R.InventoryReorderWalkthroughPage);
const PartnersPage = lazy(() => R.PartnersPage().then((m) => ({ default: m.PartnersPage })));
const PrivacyPolicyPage = lazy(() => R.PrivacyPolicyPage().then((m) => ({ default: m.PrivacyPolicyPage })));
const TermsOfServicePage = lazy(() => R.TermsOfServicePage().then((m) => ({ default: m.TermsOfServicePage })));
const AppPrivacyPage = lazy(() => R.AppPrivacyPage().then((m) => ({ default: m.AppPrivacyPage })));
const DataSafetyPage = lazy(() => R.DataSafetyPage().then((m) => ({ default: m.DataSafetyPage })));
const EulaPage = lazy(() => R.EulaPage().then((m) => ({ default: m.EulaPage })));
const ConnectAssistantPage = lazy(() => R.ConnectAssistantPage().then((m) => ({ default: m.ConnectAssistantPage })));
const SupportPage = lazy(() => R.SupportPage().then((m) => ({ default: m.SupportPage })));
const DeleteAccountPage = lazy(() => R.DeleteAccountPage().then((m) => ({ default: m.DeleteAccountPage })));
const ContactPage = lazy(() => R.ContactPage().then((m) => ({ default: m.ContactPage })));
const WholesalePriceCalculatorPage = lazy(() => R.WholesalePriceCalculatorPage().then((m) => ({ default: m.WholesalePriceCalculatorPage })));
const PerpetualVsPeriodicInventoryPage = lazy(() => R.PerpetualVsPeriodicInventoryPage().then((m) => ({ default: m.PerpetualVsPeriodicInventoryPage })));
const WhatIsABackorderPage = lazy(() => R.WhatIsABackorderPage().then((m) => ({ default: m.WhatIsABackorderPage })));
const FefoStockRotationPage = lazy(() => R.FefoStockRotationPage().then((m) => ({ default: m.FefoStockRotationPage })));
const BinLocationPage = lazy(() => R.BinLocationPage().then((m) => ({ default: m.BinLocationPage })));
const RetailInventoryMethodCalculatorPage = lazy(() => R.RetailInventoryMethodCalculatorPage().then((m) => ({ default: m.RetailInventoryMethodCalculatorPage })));
const InventoryReconciliationPage = lazy(() => R.InventoryReconciliationPage().then((m) => ({ default: m.InventoryReconciliationPage })));
const StockLedgerPage = lazy(() => R.StockLedgerPage().then((m) => ({ default: m.StockLedgerPage })));
const KanbanInventoryPage = lazy(() => R.KanbanInventoryPage().then((m) => ({ default: m.KanbanInventoryPage })));
const PriceListTemplatePage = lazy(() => R.PriceListTemplatePage().then((m) => ({ default: m.PriceListTemplatePage })));
const VendorListTemplatePage = lazy(() => R.VendorListTemplatePage().then((m) => ({ default: m.VendorListTemplatePage })));
const ProformaInvoiceTemplatePage = lazy(() => R.ProformaInvoiceTemplatePage().then((m) => ({ default: m.ProformaInvoiceTemplatePage })));
const TransferOrderTemplatePage = lazy(() => R.TransferOrderTemplatePage().then((m) => ({ default: m.TransferOrderTemplatePage })));
const RmaFormPage = lazy(() => R.RmaFormPage().then((m) => ({ default: m.RmaFormPage })));
const CreditMemoTemplatePage = lazy(() => R.CreditMemoTemplatePage().then((m) => ({ default: m.CreditMemoTemplatePage })));
const QuoteTemplatePage = lazy(() => R.QuoteTemplatePage().then((m) => ({ default: m.QuoteTemplatePage })));
const LineSheetTemplatePage = lazy(() => R.LineSheetTemplatePage().then((m) => ({ default: m.LineSheetTemplatePage })));
const InvoiceTemplatePage = lazy(() => R.InvoiceTemplatePage().then((m) => ({ default: m.InvoiceTemplatePage })));
const CommercialInvoiceTemplatePage = lazy(() => R.CommercialInvoiceTemplatePage().then((m) => ({ default: m.CommercialInvoiceTemplatePage })));
const PurchaseRequisitionTemplatePage = lazy(() => R.PurchaseRequisitionTemplatePage().then((m) => ({ default: m.PurchaseRequisitionTemplatePage })));
const FreeToolsPage = lazy(() => R.FreeToolsPage().then((m) => ({ default: m.FreeToolsPage })));
const SitemapPage = lazy(() => R.SitemapPage().then((m) => ({ default: m.SitemapPage })));
const SmsProgramPage = lazy(() => R.SmsProgramPage().then((m) => ({ default: m.SmsProgramPage })));
const ChewOnThisWebinarPage = lazy(R.ChewOnThisWebinarPage);
const NotFoundPage = lazy(() => R.NotFoundPage().then((m) => ({ default: m.NotFoundPage })));

function HomePage() {
  const { variant } = useVariant();

  // Agency page is the default experience; old page still accessible via other variants
  if (variant === 'default' || variant === 'agency') {
    return <AgencyPage />;
  }

  return <LegacyHome />;
}

function App() {
  return (
    <ThemeProvider>
      <VariantProvider>
        <Suspense fallback={null}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/3pl" element={<ThreePLPage />} />
            <Route path="/in-store-pickup" element={<PickupPage />} />
            <Route path="/charity-retail" element={<CharityRetailPage />} />
            <Route path="/accountants" element={<AccountantsPage />} />
            <Route path="/book-a-call" element={<BookRedirect />} />
            <Route path="/meeting-confirmed" element={<MeetingConfirmedPage />} />
            {/* Unlisted prospect reports. Reached by direct URL only: no nav
                links anywhere, noindex meta on the route, slugs unguessable.
                New prospects are added in src/reports/prospects.ts, no new
                routes or components needed. */}
            <Route path="/r/:slug" element={<ProspectReportRoute />} />
            {/* Reduce Stockouts & Overstock campaign variant. The requested
                "&" slug is registered as-is, plus a clean ampersand-free alias
                (recommended for ad links, since "&" gets percent-encoded). */}
            <Route path="/reduce-stockouts-&-overstock" element={<StockoutsPage />} />
            <Route path="/reduce-stockouts-overstock" element={<StockoutsPage />} />
            <Route path="/forecasting" element={<Navigate to="/reduce-stockouts-overstock/" replace />} />
            {/* Fishbowl Inventory alternative campaign page (Google Ads). */}
            <Route path="/fishbowl" element={<Navigate to="/fishbowl-alternative/" replace />} />
            <Route path="/fishbowl-alternative" element={<FishbowlPage />} />
            <Route path="/cin7-alternative" element={<Cin7AlternativePage />} />
            <Route path="/zoho-inventory-alternative" element={<ZohoInventoryAlternativePage />} />
            <Route path="/inflow-alternative" element={<InflowAlternativePage />} />
            <Route path="/linnworks-alternative" element={<LinnworksAlternativePage />} />
            <Route path="/shopify-stocky-alternative" element={<StockyAlternativePage />} />
            <Route path="/features" element={<FeaturesOverviewPage />} />
            <Route path="/features/inventory" element={<InventoryPage />} />
            <Route path="/demand-forecasting-software" element={<DemandForecastingPage />} />
            <Route path="/features/purchasing" element={<PurchasingPage />} />
            <Route path="/features/sales" element={<SalesPage />} />
            <Route path="/features/manufacturing" element={<ManufacturingPage />} />
            <Route path="/features/warehousing" element={<WarehousingPage />} />
            <Route path="/features/tools-services" element={<ToolsServicesPage />} />
            <Route path="/features/accounting" element={<AccountingPage />} />
            <Route path="/features/mobile" element={<MobilePage />} />
            <Route path="/text-with-sparki" element={<TextWithSparkiPage />} />
            <Route path="/features/signals-automation" element={<SignalsAutomationPage />} />
            <Route path="/features/wholesale-suppliers" element={<WholesaleSuppliersPage />} />
            <Route path="/integrations" element={<IntegrationsPage />} />
            <Route path="/shopify-inventory-management" element={<ShopifyInventoryPage />} />
            <Route path="/ai-inventory-management" element={<AiInventoryManagementPage />} />
            <Route path="/small-business-inventory-software" element={<SmallBusinessInventoryPage />} />
            <Route path="/cloud-inventory-management-software" element={<CloudInventoryManagementPage />} />
            <Route path="/chatgpt-inventory-management" element={<AiAssistantInventoryPage />} />
            <Route path="/reorder-in-chatgpt" element={<ChatgptAdPage />} />
            <Route path="/pricing" element={<PricingPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/blog" element={<BlogPage />} />
            <Route path="/blog/whats-new-in-spark" element={<BlogPage productUpdate />} />
            <Route path="/blog/:slug" element={<BlogPage />} />
            <Route path="/what-is-inventory-management" element={<InventoryManagementGuidePage />} />
            <Route path="/reorder-point-calculator" element={<ReorderPointCalculatorPage />} />
            <Route path="/eoq-calculator" element={<EoqCalculatorPage />} />
            <Route path="/inventory-turnover-calculator" element={<InventoryTurnoverCalculatorPage />} />
            <Route path="/safety-stock-calculator" element={<SafetyStockCalculatorPage />} />
            <Route path="/sell-through-rate-calculator" element={<SellThroughRateCalculatorPage />} />
            <Route path="/weeks-of-supply-calculator" element={<WeeksOfSupplyCalculatorPage />} />
            <Route path="/markup-calculator" element={<MarkupCalculatorPage />} />
            <Route path="/purchase-order-template" element={<PurchaseOrderTemplatePage />} />
            <Route path="/inventory-template" element={<InventoryTemplatePage />} />
            <Route path="/cycle-counting" element={<CycleCountingPage />} />
            <Route path="/ending-inventory-calculator" element={<EndingInventoryCalculatorPage />} />
            <Route path="/landed-cost-calculator" element={<LandedCostCalculatorPage />} />
            <Route path="/gmroi-calculator" element={<GmroiCalculatorPage />} />
            <Route path="/inventory-carrying-cost-calculator" element={<InventoryCarryingCostCalculatorPage />} />
            <Route path="/bill-of-materials-template" element={<BillOfMaterialsTemplatePage />} />
            <Route path="/inventory-shrinkage-calculator" element={<InventoryShrinkageCalculatorPage />} />
            <Route path="/packing-slip-template" element={<PackingSlipTemplatePage />} />
            <Route path="/lead-time-calculator" element={<LeadTimeCalculatorPage />} />
            <Route path="/sales-order-template" element={<SalesOrderTemplatePage />} />
            <Route path="/fill-rate-calculator" element={<FillRateCalculatorPage />} />
            <Route path="/stock-to-sales-ratio-calculator" element={<StockToSalesRatioCalculatorPage />} />
            <Route path="/upc-barcode-generator" element={<UpcBarcodeGeneratorPage />} />
            <Route path="/fifo-lifo-calculator" element={<FifoLifoCalculatorPage />} />
            <Route path="/days-inventory-outstanding-calculator" element={<DaysInventoryOutstandingCalculatorPage />} />
            <Route path="/inventory-write-off-calculator" element={<InventoryWriteOffCalculatorPage />} />
            <Route path="/goods-received-note-template" element={<GoodsReceivedNoteTemplatePage />} />
            <Route path="/integrations/zapier" element={<ZapierIntegrationPage />} />
            <Route path="/kitting-inventory" element={<KittingInventoryPage />} />
            <Route path="/research/stockouts-hidden-demand" element={<StockoutStudyPage />} />
            <Route path="/inventory-reorder-walkthrough" element={<InventoryReorderWalkthroughPage />} />
            <Route path="/partners" element={<PartnersPage />} />
            <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
            <Route path="/terms-of-service" element={<TermsOfServicePage />} />
            <Route path="/app-privacy" element={<AppPrivacyPage />} />
            <Route path="/data-safety" element={<DataSafetyPage />} />
            <Route path="/eula" element={<EulaPage />} />
            <Route path="/connect-spark-to-your-assistant" element={<ConnectAssistantPage />} />
            <Route path="/support" element={<SupportPage />} />
            <Route path="/delete-account" element={<DeleteAccountPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/wholesale-price-calculator" element={<WholesalePriceCalculatorPage />} />
            <Route path="/perpetual-vs-periodic-inventory" element={<PerpetualVsPeriodicInventoryPage />} />
            <Route path="/what-is-a-backorder" element={<WhatIsABackorderPage />} />
            <Route path="/fefo-stock-rotation" element={<FefoStockRotationPage />} />
            <Route path="/bin-location" element={<BinLocationPage />} />
            <Route path="/retail-inventory-method-calculator" element={<RetailInventoryMethodCalculatorPage />} />
            <Route path="/inventory-reconciliation" element={<InventoryReconciliationPage />} />
            <Route path="/stock-ledger" element={<StockLedgerPage />} />
            <Route path="/kanban-inventory" element={<KanbanInventoryPage />} />
            <Route path="/price-list-template" element={<PriceListTemplatePage />} />
            <Route path="/vendor-list-template" element={<VendorListTemplatePage />} />
            <Route path="/proforma-invoice-template" element={<ProformaInvoiceTemplatePage />} />
            <Route path="/transfer-order-template" element={<TransferOrderTemplatePage />} />
            <Route path="/rma-form" element={<RmaFormPage />} />
            <Route path="/credit-memo-template" element={<CreditMemoTemplatePage />} />
            <Route path="/quote-template" element={<QuoteTemplatePage />} />
            <Route path="/line-sheet-template" element={<LineSheetTemplatePage />} />
            <Route path="/invoice-template" element={<InvoiceTemplatePage />} />
            <Route path="/commercial-invoice-template" element={<CommercialInvoiceTemplatePage />} />
            <Route path="/purchase-requisition-template" element={<PurchaseRequisitionTemplatePage />} />
            <Route path="/tools" element={<FreeToolsPage />} />
            <Route path="/sitemap" element={<SitemapPage />} />
            <Route path="/sms-program" element={<SmsProgramPage />} />
            <Route path="/chew-on-this-webinar" element={<ChewOnThisWebinarPage />} />
            <Route path="/404" element={<NotFoundPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </VariantProvider>
    </ThemeProvider>
  );
}

export default App;
