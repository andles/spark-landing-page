// ─────────────────────────────────────────────────────────────────────────────

import { updatePath, whatsNew } from '../blog/whatsNew';
import { buildFaqSchema } from '../agency/campaignFaqs';
import { buildAccountantFaqSchema } from '../agency/accountants/accountantFaqs';
import { buildCharityFaqSchema } from '../agency/charity/charityFaqs';
import { buildAlternativesItemListSchema } from '../agency/competitors/alternativesData';
import { buildCompetitorFaqSchema } from '../agency/competitors/competitorData';
import { homeFaqs } from '../agency/homeFaqs';
import { pricingFaqs } from '../agency/pricingData';
import { toolsServicesFaqs } from '../pages/features/toolsServicesData';
import { foundationsVideo } from '../agency/foundationsVideo';
import { fishbowlVideo } from '../agency/fishbowl/fishbowlVideo';
import { inventoryReorderWalkthroughTranscript } from '../content/inventoryReorderWalkthrough';
import { eoqFaqs } from '../content/eoq';
import { inventoryTurnoverFaqs } from '../content/inventoryTurnover';
import { reorderPointFaqs } from '../content/reorderPoint';
import { safetyStockFaqs } from '../content/safetyStock';
import { sellThroughFaqs } from '../content/sellThrough';
import { weeksOfSupplyFaqs } from '../content/weeksOfSupply';
import { markupFaqs } from '../content/markup';
import { purchaseOrderFaqs } from '../content/purchaseOrderTemplate';
import { inventoryTemplateFaqs } from '../content/inventoryTemplate';
import { endingInventoryFaqs } from '../content/endingInventory';
import { landedCostFaqs } from '../content/landedCost';
import { gmroiFaqs } from '../content/gmroi';
import { carryingCostFaqs } from '../content/carryingCost';
import { bomFaqs } from '../content/billOfMaterials';
import { shrinkageFaqs } from '../content/shrinkage';
import { packingSlipFaqs } from '../content/packingSlip';
import { leadTimeFaqs } from '../content/leadTime';
import { salesOrderFaqs } from '../content/salesOrder';
import { fillRateFaqs } from '../content/fillRate';
import { stockToSalesFaqs } from '../content/stockToSales';
import { writeOffFaqs } from '../content/inventoryWriteOff';
import { dioFaqs } from '../content/daysInventoryOutstanding';
import { wholesalePriceFaqs } from '../content/wholesalePrice';
import { backorderFaqs } from '../content/backorder';
import { fefoFaqs } from '../content/fefo';
import { binFaqs } from '../content/binLocation';
import { retailMethodFaqs } from '../content/retailMethod';
import { reconciliationFaqs } from '../content/reconciliation';
import { stockLedgerFaqs } from '../content/stockLedger';
import { kanbanFaqs } from '../content/kanban';
import { priceListFaqs } from '../content/priceList';
import { vendorFaqs } from '../content/vendorScorecard';
import { proformaInvoiceFaqs } from '../content/proformaInvoice';
import { transferOrderFaqs } from '../content/transferOrder';
import { rmaFormFaqs } from '../content/rmaForm';
import { creditMemoFaqs } from '../content/creditMemo';
import { quoteFaqs } from '../content/quoteTemplate';
import { lineSheetFaqs } from '../content/lineSheet';
import { invoiceFaqs } from '../content/invoiceTemplate';
import { commercialInvoiceFaqs } from '../content/commercialInvoice';
import { requisitionFaqs } from '../content/purchaseRequisition';
import { systemFaqs } from '../content/perpetualPeriodic';
import { costingFaqs } from '../content/fifoLifo';
import { barcodeFaqs } from '../content/upcBarcode';
import { grnFaqs } from '../content/goodsReceivedNote';
import { cycleCountingFaqs } from '../content/cycleCounting';
import { kittingFaqs } from '../content/kitting';
import { STUDY_PATH, STUDY_PUBLISHED, dataset, stockoutStudyFaqs } from '../content/stockoutStudy';
import { smallBusinessFaqs } from '../content/smallBusiness';
import { cloudInventoryFaqs } from '../content/cloudInventory';
import { assistantFaqs } from '../content/aiAssistants';
import { APP_STORE_URL, GOOGLE_PLAY_URL } from '../content/appStores';
import { aiInventoryFaqs } from '../content/aiInventoryManagement';
import {
  buildFaqPageSchema, demandForecastingFaqs, integrationsFaqs, mobileFaqs, signalsFaqs, textWithSparkiFaqs, wholesaleFaqs,
} from '../pages/features/featureFaqs';
// Per-route SEO metadata - single source of truth.
//
// Used in two places:
// - scripts/prerender.mjs bakes these into the static HTML at build time
//   (title, meta description, canonical, Open Graph tags, sitemap.xml)
// - RouteMetaUpdater applies title/description on client-side navigation
//
// Routes NOT listed here are not prerendered and keep the index.html defaults
// (/book-a-call is a client-side redirect; /r/:slug reports are unlisted).
// ─────────────────────────────────────────────────────────────────────────────

export const SITE_URL = 'https://sparkinventory.com';

export interface RouteMeta {
  socialImage?: { path: string; width: number; height: number; alt: string };
  socialType?: 'website' | 'article';
  path: string;
  title: string;
  description: string;
  /** Date of the last significant visible-content or structured-data change (YYYY-MM-DD). */
  lastModified?: string;
  /** More specific schema.org page type when WebPage is too generic. */
  webPageType?: 'WebPage' | 'CollectionPage' | 'ContactPage' | 'AboutPage';
  /** Exclude from search indexes (baked as <meta name="robots">, kept out of sitemap.xml) */
  noindex?: boolean;
  /** Canonical URL path when this route is an alias of another */
  canonical?: string;
  /** Additional schema.org nodes added to the page's JSON-LD graph. */
  schema?: Record<string, unknown>[];
  /**
   * Raw HTML injected into this route's <head> at prerender time, after the
   * SEO tags (and therefore after the global gtag base tag in index.html).
   * Used for per-page tracking snippets. Only runs on a full page load of the
   * prerendered file, which is what a Calendly redirect produces.
   */
  headHtml?: string;
}

/**
 * Google Ads event snippet for the "Sign-up" conversion action. Fires on the
 * /meeting-confirmed page, which Calendly redirects to after a real booking,
 * so one booking = one conversion. The AW-17962279599 base tag is loaded
 * globally in index.html; this only sends the event.
 */
export const MEETING_CONFIRMED_CONVERSION_SNIPPET = `<!-- Event snippet for Sign-up conversion page -->
<script>
  gtag('event', 'conversion', {'send_to': 'AW-17962279599/4ZHsCJbXouQcEK_FivVC'});
</script>`;

const HOME_SCHEMA: Record<string, unknown>[] = [
  {
    '@type': 'VideoObject',
    '@id': `${SITE_URL}/#video`,
    name: foundationsVideo.name,
    description: foundationsVideo.description,
    thumbnailUrl: [`${SITE_URL}${foundationsVideo.posterSrc}`],
    contentUrl: `${SITE_URL}${foundationsVideo.mp4Src}`,
    uploadDate: foundationsVideo.uploadDate,
    duration: foundationsVideo.duration,
    inLanguage: 'en',
    publisher: { '@id': `${SITE_URL}/#organization` },
    isPartOf: { '@id': `${SITE_URL}/#webpage` },
  },
  {
    '@type': 'SoftwareApplication',
    '@id': `${SITE_URL}/#software`,
    name: 'Spark Inventory',
    url: `${SITE_URL}/`,
    applicationCategory: 'BusinessApplication',
    applicationSubCategory: 'Inventory Management Software',
    operatingSystem: 'Web, iOS, Android',
    description:
      'AI inventory management software that connects demand forecasting, purchasing, sales, warehousing, manufacturing, and accounting.',
    publisher: { '@id': `${SITE_URL}/#organization` },
    featureList: [
      'AI demand forecasting',
      'Multichannel inventory management',
      'Purchase order recommendations and approvals',
      'Warehouse and manufacturing workflows',
      'QuickBooks and ecommerce integrations',
    ],
    offers: {
      '@type': 'AggregateOffer',
      lowPrice: '0',
      highPrice: '1999',
      priceCurrency: 'USD',
      offerCount: '7',
      url: `${SITE_URL}/pricing/`,
    },
  },
  {
    '@type': 'FAQPage',
    '@id': `${SITE_URL}/#faq`,
    mainEntity: homeFaqs.map(({ question, answer }) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: answer,
      },
    })),
  },
];

export const routeMeta: RouteMeta[] = [
  {
    path: '/',
    title: 'AI Inventory Management Software | Spark Inventory',
    description:
      'Spark Inventory plans every reorder, drafts purchase orders for your approval, and connects sales, warehousing, and accounting in one system.',
    lastModified: foundationsVideo.uploadDate,
    schema: HOME_SCHEMA,
  },
  {
    path: '/3pl',
    title: 'AI Forecasting, Price Books & Run Planning for 3PLs | Spark',
    description:
      'Give clients AI forecasting and live visibility while your team manages price books, purchasing, run economics, and client workspaces in one platform.',
    lastModified: '2026-08-24',
    schema: [buildFaqSchema('3pl')],
  },
  {
    path: '/in-store-pickup',
    title: 'BOPIS Software on Accurate In-Store Inventory | Spark',
    description:
      'Buy online, pick up in store (BOPIS) on accurate in-store inventory: real-time stock by store, pickup order tracking, and AI forecasting.',
    lastModified: '2026-10-26',
    schema: [buildFaqSchema('pickup')],
  },
  {
    path: '/accountants',
    title: 'Inventory Software for Accountants and Bookkeepers | Spark',
    description:
      'Recommend Spark Inventory to clients who hold stock or manufacture. COGS posted at shipment with FIFO or average cost, landed cost, and QuickBooks Online, Xero, and Zoho Books sync.',
    lastModified: '2026-11-02',
    schema: [buildAccountantFaqSchema()],
  },
  {
    path: '/charity-retail',
    title: 'AI Inventory Management for Charity Retail | Spark Inventory',
    description:
      'Spark prices donated goods with computer vision and live resale comps, routes every item to its best channel, and turns dead stock into funding for the mission.',
    lastModified: '2026-08-26',
    schema: [buildCharityFaqSchema()],
  },
  {
    path: '/reduce-stockouts-overstock',
    title: 'Reduce Stockouts & Overstock with AI Forecasting | Spark',
    description:
      'Reduce excess inventory and stockouts with explainable AI forecasting, adaptive reorder recommendations, and reviewed purchase orders.',
    lastModified: '2026-11-30',
    schema: [buildFaqSchema('stockouts')],
  },
  {
    path: '/reduce-stockouts-&-overstock',
    title: 'Reduce Stockouts & Overstock with AI Forecasting | Spark',
    description:
      'Reduce excess inventory and stockouts with explainable AI forecasting, adaptive reorder recommendations, and reviewed purchase orders.',
    lastModified: '2026-11-30',
    canonical: '/reduce-stockouts-overstock',
    schema: [buildFaqSchema('stockouts')],
  },
  {
    path: '/fishbowl-alternative',
    title: 'Fishbowl Alternatives: 5 Options Compared | Spark Inventory',
    description:
      'Compare 5 Fishbowl alternatives on price, users, and planning. Spark imports your Fishbowl backup, forecasts each SKU, and is free until your contract ends.',
    lastModified: '2026-11-20',
    schema: [
      { ...buildFaqSchema('fishbowl'), '@id': `${SITE_URL}/fishbowl-alternative/#faq` },
      buildAlternativesItemListSchema('fishbowl'),
      {
        '@type': 'VideoObject',
        '@id': `${SITE_URL}/fishbowl-alternative/#video`,
        name: fishbowlVideo.name,
        description: fishbowlVideo.description,
        thumbnailUrl: [`${SITE_URL}${fishbowlVideo.posterSrc}`],
        contentUrl: `${SITE_URL}${fishbowlVideo.mp4Src}`,
        uploadDate: fishbowlVideo.uploadDate,
        duration: fishbowlVideo.duration,
        inLanguage: 'en',
        transcript: fishbowlVideo.transcript.join(' '),
        publisher: { '@id': `${SITE_URL}/#organization` },
        isPartOf: { '@id': `${SITE_URL}/fishbowl-alternative/#webpage` },
      },
    ],
  },
  {
    path: '/cin7-alternative',
    title: 'Cin7 Alternatives: 5 Options Compared | Spark Inventory',
    description:
      'Compare 5 Cin7 alternatives on price, users, and planning. Spark includes demand forecasts and draft POs with no add-on and unlimited users on paid plans.',
    lastModified: '2026-11-06',
    schema: [buildCompetitorFaqSchema('cin7'), buildAlternativesItemListSchema('cin7')],
  },
  {
    path: '/zoho-inventory-alternative',
    title: 'Zoho Inventory Alternatives: 5 Options Compared | Spark',
    description:
      'Compare 5 Zoho Inventory alternatives on price, users, and planning. Spark includes demand forecasts and draft POs, with unlimited users on paid plans.',
    lastModified: '2026-11-06',
    schema: [buildCompetitorFaqSchema('zoho'), buildAlternativesItemListSchema('zoho')],
  },
  {
    path: '/inflow-alternative',
    title: 'inFlow Alternatives: 5 Options Compared | Spark Inventory',
    description:
      'Compare 5 inFlow alternatives on price, users, and planning. Spark includes demand forecasts and draft POs, unlimited users, and no onboarding fee.',
    lastModified: '2026-11-06',
    schema: [buildCompetitorFaqSchema('inflow'), buildAlternativesItemListSchema('inflow')],
  },
  {
    path: '/linnworks-alternative',
    title: 'Linnworks Alternative With Forecasting Included | Spark',
    description:
      'Switch from Linnworks to Spark Inventory for Demand ESP forecasting with no add-on, live reorder alerts by text, published pricing, and no onboarding fee.',
    lastModified: '2026-10-26',
    schema: [buildCompetitorFaqSchema('linnworks')],
  },
  {
    path: '/shopify-stocky-alternative',
    title: 'Shopify Stocky Alternative After the Shutdown | Spark',
    description:
      'Stocky shut down August 31, 2026. Import your Stocky purchase order history into Spark, learn real supplier lead times, and get Demand ESP forecasts and reorder alerts by text.',
    lastModified: '2026-10-29',
    schema: [buildCompetitorFaqSchema('stocky')],
  },
  {
    path: '/meeting-confirmed',
    title: 'Meeting Confirmed | Spark Inventory',
    description: 'Your call is booked. Here is what to expect and how to prepare.',
    noindex: true,
    headHtml: MEETING_CONFIRMED_CONVERSION_SNIPPET,
  },
  {
    path: '/404',
    title: 'Page Not Found | Spark Inventory',
    description: 'The page you requested could not be found. Browse Spark Inventory solutions, product features, or support.',
    noindex: true,
  },
  {
    path: '/features',
    title: 'Inventory Management Features | Spark Inventory',
    description:
      'Explore Spark Inventory features for inventory, purchasing, sales, manufacturing, warehouses, QuickBooks, Sparki, and governed MCP automation.',
    lastModified: '2026-08-24',
    webPageType: 'CollectionPage',
  },
  {
    path: '/features/inventory',
    title: 'Inventory Management Software | Spark Inventory',
    description:
      'SKU and variant management, bundles and kits, barcodes, and real-time stock levels across every location and sales channel.',
    lastModified: '2026-08-31',
  },
  {
    path: '/demand-forecasting-software',
    title: 'Demand Forecasting Software for Every SKU | Spark Inventory',
    description:
      'Demand ESP picks a forecasting method for every SKU, corrects for stockouts and promotions, and turns forecasts into draft purchase orders.',
    lastModified: '2026-11-30',
    schema: [buildFaqPageSchema(`${SITE_URL}/demand-forecasting-software/#faq`, demandForecastingFaqs)],
  },
  {
    path: '/features/purchasing',
    title: 'Purchasing and Reorder Planning Software | Spark Inventory',
    description:
      'Plan reorders with Demand ESP forecasts, then turn recommendations into reviewed draft purchase orders, supplier workflows, and receiving.',
    lastModified: '2026-11-30',
  },
  {
    path: '/features/sales',
    title: 'Sales Orders & Invoicing Software | Spark Inventory',
    description:
      'Sales order management, invoicing and billing, backorders, and multichannel order sync in one system of record.',
    lastModified: '2026-08-31',
  },
  {
    path: '/features/manufacturing',
    title: 'Manufacturing & BOM Software | Spark Inventory',
    description:
      'Multi-level bills of materials, manufacturing orders, and component availability planning tied directly to live inventory.',
    lastModified: '2026-08-31',
  },
  {
    path: '/features/warehousing',
    title: 'Warehouse Management Software | Spark Inventory',
    description:
      'Multi-warehouse inventory, bin-level locations, transfers, and cycle counts with real-time accuracy.',
    lastModified: '2026-11-12',
  },
  {
    path: '/features/mobile',
    title: 'Mobile Warehouse & Barcode Scanning App | Spark Inventory',
    description:
      'Receive, pick, pack, ship, count, and move stock from iPhone, iPad, or Android with camera or rugged scanner support, all on the same live inventory.',
    lastModified: '2026-12-29',
    schema: [
      {
        '@type': 'SoftwareApplication',
        '@id': `${SITE_URL}/features/mobile/#app`,
        name: 'Spark Inventory Mobile',
        applicationCategory: 'BusinessApplication',
        applicationSubCategory: 'Warehouse management',
        operatingSystem: 'iOS, iPadOS, Android',
        downloadUrl: [APP_STORE_URL, GOOGLE_PLAY_URL],
        sameAs: [APP_STORE_URL, GOOGLE_PLAY_URL],
        description:
          'Mobile warehouse app for Spark Inventory: scan-first receiving, pick lists with Auto Pick, packing, transfers, counts, signals, and the in-store Pickup Monitor.',
        screenshot: [
          `${SITE_URL}/screens/mobile-home.webp`,
          `${SITE_URL}/screens/mobile-receiving.webp`,
          `${SITE_URL}/screens/mobile-pick.webp`,
        ],
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      buildFaqPageSchema(`${SITE_URL}/features/mobile/#faq`, mobileFaqs),
    ],
  },
  {
    path: '/features/signals-automation',
    title: 'Inventory Alerts & Automation Rules | Spark Inventory',
    description:
      'Spark Signal turns reorder, demand, and supplier changes into proposed actions. Write rules in plain English and choose Observe, Propose, or Autopilot.',
    lastModified: '2026-10-09',
    schema: [buildFaqPageSchema(`${SITE_URL}/features/signals-automation/#faq`, signalsFaqs)],
  },
  {
    path: '/text-with-sparki',
    title: 'Text with Sparki: Inventory Management by Text | Spark',
    description:
      'Text Sparki, Spark Inventory’s AI assistant. Ask about stock by SMS, get alerts and a daily brief, and confirm draft purchase orders with one reply.',
    lastModified: '2026-10-09',
    schema: [
      {
        '@type': 'VideoObject',
        '@id': `${SITE_URL}/text-with-sparki/#video`,
        name: 'Text with Sparki: from a text to a draft purchase order',
        description: 'Ask Sparki what needs reordering by text, choose the item, reply yes, and a draft purchase order is created in Spark Inventory.',
        thumbnailUrl: [`${SITE_URL}/media/spark-solo-text-to-po-poster.jpg`],
        contentUrl: `${SITE_URL}/media/spark-solo-text-to-po.mp4`,
        uploadDate: '2026-10-09',
        duration: 'PT42S',
        inLanguage: 'en',
        publisher: { '@id': `${SITE_URL}/#organization` },
        isPartOf: { '@id': `${SITE_URL}/text-with-sparki/#webpage` },
      },
      buildFaqPageSchema(`${SITE_URL}/text-with-sparki/#faq`, textWithSparkiFaqs),
    ],
  },
  {
    path: '/features/wholesale-suppliers',
    title: 'B2B Wholesale Store, Vendor Portal & EDI | Spark Inventory',
    description:
      'Run a branded B2B wholesale store, give suppliers a vendor portal for POs, trade over EDI, and match supplier invoices on one inventory plan.',
    lastModified: '2026-10-09',
    schema: [buildFaqPageSchema(`${SITE_URL}/features/wholesale-suppliers/#faq`, wholesaleFaqs)],
  },
  {
    path: '/integrations',
    title: 'Shopify, Amazon & QuickBooks Integrations | Spark Inventory',
    description:
      'Connect Shopify, Amazon FBA, WooCommerce, Square, Etsy, QuickBooks, Xero, ShipStation, EDI, and AI assistants to one Spark Inventory plan.',
    lastModified: '2026-10-09',
    webPageType: 'CollectionPage',
    schema: [
      {
        '@type': 'ItemList',
        '@id': `${SITE_URL}/integrations/#connectors`,
        name: 'Spark Inventory integrations',
        itemListElement: [
          'Shopify', 'Spark Pickup for Shopify', 'Amazon Seller Central and FBA', 'WooCommerce', 'Square', 'Faire',
          'Etsy', 'Meta Commerce', 'QuickBooks Online', 'Xero', 'Zoho Books', 'Zoho Inventory', 'ShipStation', 'Flexport', 'EDI',
          'Spark Payments', 'Gmail', 'Claude and ChatGPT',
        ].map((name, index) => ({ '@type': 'ListItem', position: index + 1, name })),
      },
      buildFaqPageSchema(`${SITE_URL}/integrations/#faq`, integrationsFaqs),
    ],
  },
  {
    path: '/features/tools-services',
    title: 'Sparki AI Agent & MCP Inventory Automation | Spark Inventory',
    description:
      'Meet Sparki, Spark’s in-app AI inventory agent, and connect ChatGPT, Claude, or another approved assistant through governed Spark MCP tools.',
    lastModified: '2026-08-31',
    schema: [
      {
        '@type': 'FAQPage',
        '@id': `${SITE_URL}/features/tools-services/#faq`,
        mainEntity: toolsServicesFaqs.map(({ question, answer }) => ({
          '@type': 'Question',
          name: question,
          acceptedAnswer: { '@type': 'Answer', text: answer },
        })),
      },
    ],
  },
  {
    path: '/features/accounting',
    title: 'Accounting & QuickBooks Integration | Spark Inventory',
    description:
      'Two-way QuickBooks Online sync: invoices, payments, and inventory adjustments flow automatically with no double entry.',
    lastModified: '2026-08-31',
  },
  {
    path: '/small-business-inventory-software',
    title: 'Inventory Software & Programs for Small Business, Free | Spark',
    description:
      'Small business inventory software: track stock, scan barcodes, forecast each SKU, and draft purchase orders. Free plans compared; Spark is free under $150K revenue.',
    lastModified: '2026-12-30',
    schema: [buildFaqPageSchema(`${SITE_URL}/small-business-inventory-software/#faq`, smallBusinessFaqs)],
  },
  {
    path: '/cloud-inventory-management-software',
    title: 'Cloud Inventory Management Software, Compared | Spark',
    description:
      'How a cloud-based inventory management system works, cloud vs on-premise, prices of five cloud tools, and a buyer’s checklist. Spark is free under $150K revenue.',
    lastModified: '2026-12-30',
    schema: [buildFaqPageSchema(`${SITE_URL}/cloud-inventory-management-software/#faq`, cloudInventoryFaqs)],
  },
  {
    path: '/ai-inventory-management',
    title: 'AI Inventory Management: What It Does | Spark Inventory',
    description:
      'How AI inventory management works: per-SKU forecasts, stockout correction, safety stock and draft orders you approve, and what to check before you buy.',
    lastModified: '2026-11-13',
    schema: [buildFaqPageSchema(`${SITE_URL}/ai-inventory-management/#faq`, aiInventoryFaqs)],
  },
  {
    path: '/chatgpt-inventory-management',
    title: 'Inventory Management in ChatGPT and Claude | Spark Inventory',
    description:
      'Ask ChatGPT or Claude what to reorder and why. Spark answers from your live stock, sales, and supplier data and drafts purchase orders you approve.',
    lastModified: '2026-11-13',
    schema: [buildFaqPageSchema(`${SITE_URL}/chatgpt-inventory-management/#faq`, assistantFaqs)],
  },
  {
    // Landing page for paid ChatGPT ads only. Kept out of search so it never
    // competes with /chatgpt-inventory-management/ (see content/chatgptAd.ts).
    path: '/reorder-in-chatgpt',
    title: 'Know What to Reorder in ChatGPT, Free | Spark Inventory',
    description:
      'Ask ChatGPT what to reorder this week. Spark answers from your own sales and stock. Free under $150K revenue, no credit card.',
    noindex: true,
  },
  {
    path: '/shopify-inventory-management',
    title: 'Shopify Inventory Management & Forecasting Software | Spark',
    description:
      'Turn Shopify sales into forecasts, reorder recommendations, and draft purchase orders with agent-guided onboarding in Spark or over MCP.',
    lastModified: '2026-12-29',
    schema: [buildFaqSchema('shopify')],
  },
  {
    path: '/pricing',
    title: 'Spark Inventory Pricing | Plans and Migration',
    description:
      'Spark Inventory pricing: Free under $150K annual revenue, then $149 to $1,999/mo monthly (or 30% off annually for a limited time). Every feature, unlimited users, and no SKU limits on every plan.',
    lastModified: '2026-12-09',
    schema: [
      {
        '@type': 'Product',
        '@id': `${SITE_URL}/pricing/#product`,
        name: 'Spark Inventory',
        description: 'AI inventory management software with demand forecasting, purchasing, warehousing, manufacturing, and agent-guided onboarding.',
        brand: { '@id': `${SITE_URL}/#organization` },
        offers: {
          '@type': 'AggregateOffer',
          lowPrice: '0',
          highPrice: '1999',
          priceCurrency: 'USD',
          offerCount: '7',
          url: `${SITE_URL}/pricing/`,
        },
      },
      {
        '@type': 'FAQPage',
        '@id': `${SITE_URL}/pricing/#faq`,
        mainEntity: pricingFaqs.map(({ question, answer }) => ({
          '@type': 'Question',
          name: question,
          acceptedAnswer: { '@type': 'Answer', text: answer },
        })),
      },
    ],
  },
  {
    path: '/about',
    title: 'About Spark Inventory | AI Planning with Human Control',
    description:
      'Learn how Spark connects inventory data, demand reasoning, and approval-led action for multichannel brands, operators, 3PLs, and manufacturers.',
    lastModified: '2026-08-24',
    webPageType: 'AboutPage',
  },
  {
    path: '/blog',
    title: 'Inventory Operations Blog | Spark Inventory',
    description: 'What’s new in Spark Inventory, plus practical guides to demand planning, purchasing and multichannel inventory operations.',
    lastModified: whatsNew.date,
    webPageType: 'CollectionPage',
  },
  {
    path: updatePath.slice(0, -1),
    title: whatsNew.title,
    description: whatsNew.description,
    lastModified: whatsNew.date,
    socialType: 'article',
    socialImage: {
      path: whatsNew.poster, width: 1920, height: 1080,
      alt: 'What’s new in Spark? Sparki recommends ordering 240 cans of Yuzu Fizz by Tuesday.',
    },
    schema: [
      {
        '@type': 'BlogPosting', '@id': SITE_URL + updatePath + '#article',
        headline: 'Big sale next week. Enough stock?',
        description: whatsNew.description, url: SITE_URL + updatePath,
        mainEntityOfPage: SITE_URL + updatePath,
        datePublished: whatsNew.date, dateModified: whatsNew.date,
        image: SITE_URL + whatsNew.poster,
        author: { '@type': 'Organization', name: 'Spark Inventory', url: SITE_URL + '/' },
        publisher: { '@id': SITE_URL + '/#organization' },
        isPartOf: { '@type': 'Blog', url: SITE_URL + '/blog/' },
        video: { '@id': SITE_URL + updatePath + '#video' },
      },
      {
        '@type': 'VideoObject', '@id': SITE_URL + updatePath + '#video',
        name: whatsNew.title, description: whatsNew.description,
        thumbnailUrl: SITE_URL + whatsNew.poster, contentUrl: SITE_URL + whatsNew.video,
        duration: 'PT1M4S', uploadDate: whatsNew.date,
      },
    ],
  },
  {
    path: '/what-is-inventory-management',
    title: 'What Is Inventory Management? Planning Guide | Spark',
    description:
      'Learn inventory tracking, planning, reorder points, days of supply, lead-time demand, stockout causes, and how to evaluate inventory software.',
    lastModified: '2026-10-26',
    schema: [
      {
        '@type': 'Article',
        '@id': `${SITE_URL}/what-is-inventory-management/#article`,
        headline: 'What Is Inventory Management? A Decision System for Stock, Supply, and Demand',
        description: 'A practical field guide to inventory tracking, planning, replenishment metrics, operating decisions, and software evaluation.',
        datePublished: '2026-08-24',
        dateModified: '2026-08-24',
        author: { '@id': `${SITE_URL}/#organization` },
        publisher: { '@id': `${SITE_URL}/#organization` },
        mainEntityOfPage: { '@id': `${SITE_URL}/what-is-inventory-management/#webpage` },
      },
      {
        '@type': 'FAQPage',
        '@id': `${SITE_URL}/what-is-inventory-management/#faq`,
        mainEntity: [
          ['What is inventory management?', 'Inventory management is the system a business uses to know what it has, where it is, what is committed, what is coming, and what action should happen next. It connects item records, stock movements, demand, purchasing, production, warehousing, and fulfillment.'],
          ['What is the difference between inventory tracking and inventory planning?', 'Inventory tracking records the current and historical position of stock. Inventory planning uses demand, supply timing, costs, and operating constraints to decide when and how much to buy, make, or move. A complete inventory system connects both.'],
          ['What causes stockouts and overstock?', 'Common causes include incomplete stock data, changing demand, stale lead times, unrecorded incoming supply, fixed reorder rules, disconnected sales channels, supplier constraints, and decisions that optimize availability without considering cash and carrying cost.'],
          ['What is a reorder point?', 'A reorder point is the inventory position at which replenishment should be triggered. A common starting formula is expected demand during lead time plus safety stock, but the useful decision also needs current allocations, incoming supply, supplier constraints, and changing demand.'],
          ['How does AI improve inventory management?', 'AI can profile source data, detect demand changes, surface missing planning inputs, calculate inventory risk, and prepare replenishment actions. The strongest workflow keeps the supporting evidence visible and gives people approval control over imports and operational writes.'],
        ].map(([name, text]) => ({ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text } })),
      },
    ],
  },
  {
    path: '/reorder-point-calculator',
    title: 'Reorder Point Formula and Calculator With Safety Stock | Spark',
    description:
      'Reorder point formula: (average daily demand × lead time) + safety stock. Worked example, three safety stock methods, and a free reorder point calculator.',
    lastModified: '2026-11-09',
    schema: [
      {
        '@type': 'WebApplication',
        '@id': `${SITE_URL}/reorder-point-calculator/#calculator`,
        name: 'Reorder Point Calculator',
        url: `${SITE_URL}/reorder-point-calculator/`,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Any',
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      {
        '@type': 'FAQPage',
        '@id': `${SITE_URL}/reorder-point-calculator/#faq`,
        mainEntity: reorderPointFaqs.map(({ question, answer }) => ({ '@type': 'Question', name: question, acceptedAnswer: { '@type': 'Answer', text: answer } })),
      },
    ],
  },
  {
    path: '/eoq-calculator',
    title: 'EOQ Calculator: Economic Order Quantity | Spark Inventory',
    description:
      'Free EOQ calculator: enter annual demand, cost per order and holding cost to find the order size with the lowest total cost, with an optional supplier minimum.',
    lastModified: '2026-10-28',
    schema: [
      {
        '@type': 'WebApplication',
        '@id': `${SITE_URL}/eoq-calculator/#calculator`,
        name: 'EOQ Calculator',
        url: `${SITE_URL}/eoq-calculator/`,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Any',
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      {
        '@type': 'FAQPage',
        '@id': `${SITE_URL}/eoq-calculator/#faq`,
        mainEntity: eoqFaqs.map(({ question, answer }) => ({ '@type': 'Question', name: question, acceptedAnswer: { '@type': 'Answer', text: answer } })),
      },
    ],
  },
  {
    path: '/inventory-turnover-calculator',
    title: 'Inventory Turnover Ratio Calculator and Formula | Spark',
    description:
      'Free inventory turnover ratio calculator: how to calculate inventory turnover from cost of goods sold and average inventory, days in inventory, and what a good ratio is.',
    lastModified: '2026-12-08',
    schema: [
      {
        '@type': 'WebApplication',
        '@id': `${SITE_URL}/inventory-turnover-calculator/#calculator`,
        name: 'Inventory Turnover Calculator',
        url: `${SITE_URL}/inventory-turnover-calculator/`,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Any',
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      {
        '@type': 'FAQPage',
        '@id': `${SITE_URL}/inventory-turnover-calculator/#faq`,
        mainEntity: inventoryTurnoverFaqs.map(({ question, answer }) => ({ '@type': 'Question', name: question, acceptedAnswer: { '@type': 'Answer', text: answer } })),
      },
    ],
  },
  {
    path: '/safety-stock-calculator',
    title: 'Safety Stock Calculator With Formula and Z Score | Spark',
    description:
      'Free safety stock calculator and formula: how to calculate safety stock from demand and lead time variability, with Z scores and a worked example.',
    lastModified: '2026-11-19',
    schema: [
      {
        '@type': 'WebApplication',
        '@id': `${SITE_URL}/safety-stock-calculator/#calculator`,
        name: 'Safety Stock Calculator',
        url: `${SITE_URL}/safety-stock-calculator/`,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Any',
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      {
        '@type': 'FAQPage',
        '@id': `${SITE_URL}/safety-stock-calculator/#faq`,
        mainEntity: safetyStockFaqs.map(({ question, answer }) => ({ '@type': 'Question', name: question, acceptedAnswer: { '@type': 'Answer', text: answer } })),
      },
    ],
  },
  {
    path: '/sell-through-rate-calculator',
    title: 'Free Sell-Through Rate Calculator (Weeks to Sell Out) | Spark Inventory',
    description:
      'Enter units on hand, received and sold to get your sell-through rate, the units left and how many weeks the rest will take to sell. Free, no sign-up.',
    lastModified: '2026-12-02',
    schema: [
      {
        '@type': 'WebApplication',
        '@id': `${SITE_URL}/sell-through-rate-calculator/#calculator`,
        name: 'Sell-Through Rate Calculator',
        url: `${SITE_URL}/sell-through-rate-calculator/`,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Any',
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      buildFaqPageSchema(`${SITE_URL}/sell-through-rate-calculator/#faq`, sellThroughFaqs),
    ],
  },
  {
    path: '/weeks-of-supply-calculator',
    title: 'Weeks of Supply Formula and Calculator | Spark Inventory',
    description:
      'Weeks of supply formula and free calculator: divide units on hand by weekly sales to get weeks and days of supply, and how much to order to reach a target.',
    lastModified: '2026-11-20',
    schema: [
      {
        '@type': 'WebApplication',
        '@id': `${SITE_URL}/weeks-of-supply-calculator/#calculator`,
        name: 'Weeks of Supply Calculator',
        url: `${SITE_URL}/weeks-of-supply-calculator/`,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Any',
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      buildFaqPageSchema(`${SITE_URL}/weeks-of-supply-calculator/#faq`, weeksOfSupplyFaqs),
    ],
  },
  {
    path: '/markup-calculator',
    title: 'Free Markup Calculator: Selling Price and Margin | Spark Inventory',
    description:
      'Enter cost and markup % to get the selling price instantly, or cost and price to get markup and margin. Free, no sign-up, with the markup formula.',
    lastModified: '2026-12-29',
    schema: [
      {
        '@type': 'WebApplication',
        '@id': `${SITE_URL}/markup-calculator/#calculator`,
        name: 'Markup Calculator',
        url: `${SITE_URL}/markup-calculator/`,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Any',
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      buildFaqPageSchema(`${SITE_URL}/markup-calculator/#faq`, markupFaqs),
    ],
  },
  {
    path: '/purchase-order-template',
    title: 'Free Purchase Order Template (Excel, Google Sheets, PDF) | Spark',
    description:
      'Free purchase order template: fill it in online and save as PDF, or download the Excel file with totals built in. Opens in Google Sheets. No sign-up.',
    lastModified: '2026-11-30',
    schema: [
      {
        '@type': 'DigitalDocument',
        '@id': `${SITE_URL}/purchase-order-template/#template`,
        name: 'Purchase Order Template',
        url: `${SITE_URL}/templates/purchase-order-template.xlsx`,
        encodingFormat: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        isAccessibleForFree: true,
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      buildFaqPageSchema(`${SITE_URL}/purchase-order-template/#faq`, purchaseOrderFaqs),
    ],
  },
  {
    path: '/ending-inventory-calculator',
    title: 'Ending Inventory Formula and Calculator (with COGS) | Spark',
    description:
      'Ending inventory = beginning inventory + purchases − COGS. Free calculator for ending inventory, beginning inventory, cost of goods sold and average inventory.',
    lastModified: '2026-11-30',
    schema: [
      {
        '@type': 'WebApplication',
        '@id': `${SITE_URL}/ending-inventory-calculator/#calculator`,
        name: 'Ending Inventory Calculator',
        url: `${SITE_URL}/ending-inventory-calculator/`,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Any',
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      buildFaqPageSchema(`${SITE_URL}/ending-inventory-calculator/#faq`, endingInventoryFaqs),
    ],
  },
  {
    path: '/landed-cost-calculator',
    title: 'Landed Cost Calculator: Formula and Cost per Unit | Spark',
    description:
      'Free landed cost calculator: add freight, insurance, duty and fees to a shipment and get the landed cost per unit for each product, split by value or quantity.',
    lastModified: '2026-12-02',
    schema: [
      {
        '@type': 'WebApplication',
        '@id': `${SITE_URL}/landed-cost-calculator/#calculator`,
        name: 'Landed Cost Calculator',
        url: `${SITE_URL}/landed-cost-calculator/`,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Any',
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      buildFaqPageSchema(`${SITE_URL}/landed-cost-calculator/#faq`, landedCostFaqs),
    ],
  },
  {
    path: '/gmroi-calculator',
    title: 'GMROI Formula and Calculator (Gross Margin Return) | Spark',
    description:
      'GMROI = gross margin ÷ average inventory at cost. Free calculator for GMROI, gross margin and inventory turnover, with a worked example and a margin by turns grid.',
    lastModified: '2026-12-02',
    schema: [
      {
        '@type': 'WebApplication',
        '@id': `${SITE_URL}/gmroi-calculator/#calculator`,
        name: 'GMROI Calculator',
        url: `${SITE_URL}/gmroi-calculator/`,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Any',
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      buildFaqPageSchema(`${SITE_URL}/gmroi-calculator/#faq`, gmroiFaqs),
    ],
  },
  {
    path: '/inventory-carrying-cost-calculator',
    title: 'Inventory Carrying Cost Calculator and Formula | Spark',
    description:
      'Free inventory carrying cost calculator: add capital, storage, insurance and shrink costs to get your carrying cost rate and the holding cost per unit, with the formula.',
    lastModified: '2026-12-03',
    schema: [
      {
        '@type': 'WebApplication',
        '@id': `${SITE_URL}/inventory-carrying-cost-calculator/#calculator`,
        name: 'Inventory Carrying Cost Calculator',
        url: `${SITE_URL}/inventory-carrying-cost-calculator/`,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Any',
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      buildFaqPageSchema(`${SITE_URL}/inventory-carrying-cost-calculator/#faq`, carryingCostFaqs),
    ],
  },
  {
    path: '/bill-of-materials-template',
    title: 'Free Bill of Materials Template (Excel, Google Sheets) | Spark',
    description:
      'Free bill of materials template: list components, quantities, costs and scrap, get the cost per unit and materials for a build. Excel download, opens in Google Sheets.',
    lastModified: '2026-12-03',
    schema: [
      {
        '@type': 'DigitalDocument',
        '@id': `${SITE_URL}/bill-of-materials-template/#template`,
        name: 'Bill of Materials Template',
        url: `${SITE_URL}/templates/bill-of-materials-template.xlsx`,
        encodingFormat: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        isAccessibleForFree: true,
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      buildFaqPageSchema(`${SITE_URL}/bill-of-materials-template/#faq`, bomFaqs),
    ],
  },
  {
    path: '/inventory-shrinkage-calculator',
    title: 'Inventory Shrinkage Calculator and Formula | Spark',
    description:
      'Free inventory shrinkage calculator: compare book inventory with your count to get shrinkage in dollars, the shrinkage rate on sales, and the sales needed to earn it back.',
    lastModified: '2026-12-04',
    schema: [
      {
        '@type': 'WebApplication',
        '@id': `${SITE_URL}/inventory-shrinkage-calculator/#calculator`,
        name: 'Inventory Shrinkage Calculator',
        url: `${SITE_URL}/inventory-shrinkage-calculator/`,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Any',
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      buildFaqPageSchema(`${SITE_URL}/inventory-shrinkage-calculator/#faq`, shrinkageFaqs),
    ],
  },
  {
    path: '/packing-slip-template',
    title: 'Free Packing Slip Template (Excel, Google Sheets, PDF) | Spark',
    description:
      'Free packing slip template: fill it in online and print or save as PDF, or download the Excel file. Ordered, shipped and backordered columns. Opens in Google Sheets.',
    lastModified: '2026-12-04',
    schema: [
      {
        '@type': 'DigitalDocument',
        '@id': `${SITE_URL}/packing-slip-template/#template`,
        name: 'Packing Slip Template',
        url: `${SITE_URL}/templates/packing-slip-template.xlsx`,
        encodingFormat: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        isAccessibleForFree: true,
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      buildFaqPageSchema(`${SITE_URL}/packing-slip-template/#faq`, packingSlipFaqs),
    ],
  },
  {
    path: '/lead-time-calculator',
    title: 'Lead Time Calculator: Formula and Lead Time Demand | Spark',
    description:
      'Free lead time calculator: add processing, production, transit and receiving days, get lead time demand and the arrival date, and measure a supplier\'s average lead time.',
    lastModified: '2026-12-05',
    schema: [
      {
        '@type': 'WebApplication',
        '@id': `${SITE_URL}/lead-time-calculator/#calculator`,
        name: 'Lead Time Calculator',
        url: `${SITE_URL}/lead-time-calculator/`,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Any',
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      buildFaqPageSchema(`${SITE_URL}/lead-time-calculator/#faq`, leadTimeFaqs),
    ],
  },
  {
    path: '/fill-rate-calculator',
    title: 'Fill Rate Calculator: Unit, Line and Order Fill Rate | Spark',
    description:
      'Free fill rate calculator: enter units, lines or orders ordered and shipped complete to get unit, line and order fill rate side by side, with the fill rate formula.',
    lastModified: '2026-12-06',
    schema: [
      {
        '@type': 'WebApplication',
        '@id': `${SITE_URL}/fill-rate-calculator/#calculator`,
        name: 'Fill Rate Calculator',
        url: `${SITE_URL}/fill-rate-calculator/`,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Any',
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      buildFaqPageSchema(`${SITE_URL}/fill-rate-calculator/#faq`, fillRateFaqs),
    ],
  },
  {
    path: '/stock-to-sales-ratio-calculator',
    title: 'Stock to Sales Ratio Calculator (and Inventory to Sales) | Spark',
    description:
      'Free stock to sales ratio calculator: beginning-of-month inventory ÷ sales, the inventory to sales ratio, and how much stock to start next month with.',
    lastModified: '2026-12-06',
    schema: [
      {
        '@type': 'WebApplication',
        '@id': `${SITE_URL}/stock-to-sales-ratio-calculator/#calculator`,
        name: 'Stock to Sales Ratio Calculator',
        url: `${SITE_URL}/stock-to-sales-ratio-calculator/`,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Any',
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      buildFaqPageSchema(`${SITE_URL}/stock-to-sales-ratio-calculator/#faq`, stockToSalesFaqs),
    ],
  },
  {
    path: '/fifo-lifo-calculator',
    title: 'FIFO and LIFO Calculator, with Weighted Average Cost | Spark',
    description:
      'Free FIFO and LIFO calculator: cost of goods sold and ending inventory under FIFO, LIFO and weighted average from your purchases and units sold, with the method explained.',
    lastModified: '2026-12-09',
    schema: [
      {
        '@type': 'WebApplication',
        '@id': `${SITE_URL}/fifo-lifo-calculator/#calculator`,
        name: 'FIFO and LIFO Calculator',
        url: `${SITE_URL}/fifo-lifo-calculator/`,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Any',
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      buildFaqPageSchema(`${SITE_URL}/fifo-lifo-calculator/#faq`, costingFaqs),
    ],
  },
  {
    path: '/upc-barcode-generator',
    title: 'Free UPC Barcode Generator (UPC-A and EAN-13) | Spark',
    description:
      'Free UPC barcode generator: type a UPC or EAN number, get the check digit and a scannable UPC-A or EAN-13 barcode to download as PNG or SVG. No watermark.',
    lastModified: '2026-12-09',
    schema: [
      {
        '@type': 'WebApplication',
        '@id': `${SITE_URL}/upc-barcode-generator/#calculator`,
        name: 'UPC Barcode Generator',
        url: `${SITE_URL}/upc-barcode-generator/`,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Any',
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      buildFaqPageSchema(`${SITE_URL}/upc-barcode-generator/#faq`, barcodeFaqs),
    ],
  },
  {
    path: '/days-inventory-outstanding-calculator',
    title: 'Days Inventory Outstanding (DIO) Calculator and Formula | Spark',
    description:
      'Free days inventory outstanding calculator: DIO = average inventory ÷ COGS × days, with inventory turnover and the cash conversion cycle from DSO and DPO.',
    lastModified: '2026-12-08',
    schema: [
      {
        '@type': 'WebApplication',
        '@id': `${SITE_URL}/days-inventory-outstanding-calculator/#calculator`,
        name: 'Days Inventory Outstanding Calculator',
        url: `${SITE_URL}/days-inventory-outstanding-calculator/`,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Any',
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      buildFaqPageSchema(`${SITE_URL}/days-inventory-outstanding-calculator/#faq`, dioFaqs),
    ],
  },
  {
    path: '/inventory-write-off-calculator',
    title: 'Inventory Write-Off Calculator: Write-Downs and Journal Entry | Spark',
    description:
      'Free inventory write-off calculator: the write-off or the write-down to net realizable value, with the journal entry to record it and the reasons stock gets written off.',
    lastModified: '2026-12-07',
    schema: [
      {
        '@type': 'WebApplication',
        '@id': `${SITE_URL}/inventory-write-off-calculator/#calculator`,
        name: 'Inventory Write-Off Calculator',
        url: `${SITE_URL}/inventory-write-off-calculator/`,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Any',
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      buildFaqPageSchema(`${SITE_URL}/inventory-write-off-calculator/#faq`, writeOffFaqs),
    ],
  },
  {
    path: '/sales-order-template',
    title: 'Free Sales Order Template, and Sales Order vs Invoice | Spark',
    description:
      'Free sales order template: fill it in online and print or save as PDF, or download the Excel file with totals, tax and shipping. Plus how a sales order differs from an invoice.',
    lastModified: '2026-12-05',
    schema: [
      {
        '@type': 'DigitalDocument',
        '@id': `${SITE_URL}/sales-order-template/#template`,
        name: 'Sales Order Template',
        url: `${SITE_URL}/templates/sales-order-template.xlsx`,
        encodingFormat: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        isAccessibleForFree: true,
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      buildFaqPageSchema(`${SITE_URL}/sales-order-template/#faq`, salesOrderFaqs),
    ],
  },
  {
    path: '/goods-received-note-template',
    title: 'Free Goods Received Note Template (GRN) for Excel and PDF | Spark',
    description:
      'Free goods received note template: record quantity ordered, received, rejected and accepted against the PO, then print it, save as PDF or download the Excel GRN.',
    lastModified: '2026-12-07',
    schema: [
      {
        '@type': 'DigitalDocument',
        '@id': `${SITE_URL}/goods-received-note-template/#template`,
        name: 'Goods Received Note Template',
        url: `${SITE_URL}/templates/goods-received-note-template.xlsx`,
        encodingFormat: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        isAccessibleForFree: true,
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      buildFaqPageSchema(`${SITE_URL}/goods-received-note-template/#faq`, grnFaqs),
    ],
  },
  {
    path: '/cycle-counting',
    title: 'Cycle Counting: How to Cycle Count Inventory (Free Planner) | Spark',
    description:
      'What cycle counting is, how to set up ABC cycle counts in 6 steps, and a free planner for how many SKUs to count each day. Plus the inventory accuracy formula.',
    lastModified: '2026-11-30',
    schema: [
      {
        '@type': 'WebApplication',
        '@id': `${SITE_URL}/cycle-counting/#planner`,
        name: 'Cycle Count Planner',
        url: `${SITE_URL}/cycle-counting/`,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Any',
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      buildFaqPageSchema(`${SITE_URL}/cycle-counting/#faq`, cycleCountingFaqs),
    ],
  },
  {
    path: '/inventory-template',
    title: 'Free Inventory Template for Excel and Google Sheets | Spark',
    description:
      'Free inventory spreadsheet template: stock value and reorder alerts built in, plus a stock count sheet. Download for Excel, Google Sheets or CSV. No sign-up.',
    lastModified: '2026-11-30',
    schema: [
      {
        '@type': 'DigitalDocument',
        '@id': `${SITE_URL}/inventory-template/#template`,
        name: 'Inventory Template',
        url: `${SITE_URL}/templates/inventory-template.xlsx`,
        encodingFormat: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        isAccessibleForFree: true,
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      buildFaqPageSchema(`${SITE_URL}/inventory-template/#faq`, inventoryTemplateFaqs),
    ],
  },
  {
    // Kept out of search until the Zapier directory approves the app; the
    // directory reviewer still needs this page public. Remove noindex (and
    // add Zapier to /integrations/) once the listing is live.
    path: '/integrations/zapier',
    title: 'Spark Inventory and Zapier: Triggers, Actions and Setup',
    description:
      'Connect Spark Inventory to Zapier: triggers for new sales orders, status changes, received purchase orders and reorder alerts, plus actions and searches.',
    lastModified: '2026-11-30',
    noindex: true,
  },
  {
    path: '/kitting-inventory',
    title: 'Kitting Inventory Software: Track Kits and Components | Spark',
    description:
      'What kitting is, how to track kit inventory, and a free calculator for how many kits you can make. Spark tracks kits, bundles and every component.',
    lastModified: '2026-11-20',
    schema: [buildFaqPageSchema(`${SITE_URL}/kitting-inventory/#faq`, kittingFaqs)],
  },
  {
    path: '/research/stockouts-hidden-demand',
    title: 'How Much Demand Do Stockouts Hide? 7.9M Store-Days Study | Spark',
    description:
      'Stockouts hid 22% to 25% of demand across 7.9 million store-product days of hourly sales and stock data, and 79% of stockout hours fell on days with a sale.',
    lastModified: STUDY_PUBLISHED,
    schema: [
      {
        '@type': 'Article',
        '@id': `${SITE_URL}${STUDY_PATH}/#article`,
        headline: 'How much demand do stockouts hide?',
        description: `An analysis of ${dataset.storeProductDays.toLocaleString('en-US')} store-product days of hourly sales and stock data from FreshRetailNet-LT: stockouts hid 22% to 25% of demand.`,
        datePublished: STUDY_PUBLISHED,
        dateModified: STUDY_PUBLISHED,
        author: { '@id': `${SITE_URL}/#organization` },
        publisher: { '@id': `${SITE_URL}/#organization` },
        mainEntityOfPage: { '@id': `${SITE_URL}${STUDY_PATH}/#webpage` },
        isBasedOn: {
          '@type': 'Dataset',
          name: dataset.name,
          description: `${dataset.name} by ${dataset.publisher}: hourly sales and stock-status records for fresh grocery products from ${dataset.stores.toLocaleString('en-US')} stores in China, ${dataset.firstDay} to ${dataset.lastDay}. Spark Inventory used ${dataset.storeProductDays.toLocaleString('en-US')} store-product days from it to measure demand hidden by stockouts.`,
          url: dataset.url,
          license: dataset.licenceUrl,
          creator: { '@type': 'Organization', name: dataset.publisher },
          temporalCoverage: `${dataset.firstDay}/${dataset.lastDay}`,
        },
      },
      buildFaqPageSchema(`${SITE_URL}${STUDY_PATH}/#faq`, stockoutStudyFaqs),
    ],
  },
  {
    path: '/inventory-reorder-walkthrough',
    title: 'Inventory Reorder Walkthrough: Forecast to Draft PO | Spark',
    description:
      'Watch Spark turn sales history, seasonality, stock, incoming supply, and purchasing constraints into a draft purchase order you review.',
    lastModified: '2026-12-28',
    schema: [
      {
        '@type': 'VideoObject',
        '@id': `${SITE_URL}/inventory-reorder-walkthrough/#video`,
        name: 'From Demand Signal to Reviewed Purchase Order',
        description: 'A three minute Spark Inventory product walkthrough using clearly labeled example data.',
        thumbnailUrl: [`${SITE_URL}/walkthrough/full-reorder-walkthrough-poster.png`],
        contentUrl: `${SITE_URL}/walkthrough/full-reorder-walkthrough.mp4`,
        uploadDate: '2026-09-17',
        duration: 'PT2M44S',
        inLanguage: 'en',
        transcript: inventoryReorderWalkthroughTranscript.join(' '),
        publisher: { '@id': `${SITE_URL}/#organization` },
        isPartOf: { '@id': `${SITE_URL}/inventory-reorder-walkthrough/#webpage` },
      },
    ],
  },
  {
    path: '/partners',
    title: 'Partners | Spark Inventory',
    description: 'Partner with SPARK as a 3PL, an agency or consultant, or a referral partner, and grow with inventory-driven businesses.',
  },
  {
    path: '/contact',
    title: 'Contact Us | Spark Inventory',
    description: 'Get in touch with the SPARK team for sales, support, or partnership questions.',
    webPageType: 'ContactPage',
  },
  {
    path: '/wholesale-price-calculator',
    title: 'Wholesale Price Calculator: From Cost or Retail Price | Spark',
    description:
      'Free wholesale price calculator: set a wholesale price from unit cost and target margin, or work back from retail price and the retailer margin. Keystone included.',
    lastModified: '2026-12-10',
    schema: [
      {
        '@type': 'WebApplication',
        '@id': `${SITE_URL}/wholesale-price-calculator/#calculator`,
        name: 'Wholesale Price Calculator',
        url: `${SITE_URL}/wholesale-price-calculator/`,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Any',
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      buildFaqPageSchema(`${SITE_URL}/wholesale-price-calculator/#faq`, wholesalePriceFaqs),
    ],
  },
  {
    path: '/perpetual-vs-periodic-inventory',
    title: 'Perpetual vs Periodic Inventory System (with Calculator) | Spark',
    description:
      'Perpetual vs periodic inventory systems compared: how each records stock, COGS and shrinkage, with a calculator that runs one period through both.',
    lastModified: '2026-12-10',
    schema: [
      {
        '@type': 'WebApplication',
        '@id': `${SITE_URL}/perpetual-vs-periodic-inventory/#calculator`,
        name: 'Perpetual vs Periodic Inventory Calculator',
        url: `${SITE_URL}/perpetual-vs-periodic-inventory/`,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Any',
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      buildFaqPageSchema(`${SITE_URL}/perpetual-vs-periodic-inventory/#faq`, systemFaqs),
    ],
  },
  {
    path: '/what-is-a-backorder',
    title: 'What Is a Backorder? Meaning, Timing and How to Manage It | Spark',
    description:
      'What a backorder is, what backordered means for shoppers and sellers, how long backorders take, and a free estimator for how much ships now and when the rest ships.',
    lastModified: '2026-12-15',
    schema: [
      {
        '@type': 'WebApplication',
        '@id': `${SITE_URL}/what-is-a-backorder/#calculator`,
        name: 'Backorder Estimator',
        url: `${SITE_URL}/what-is-a-backorder/`,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Any',
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      buildFaqPageSchema(`${SITE_URL}/what-is-a-backorder/#faq`, backorderFaqs),
    ],
  },
  {
    path: '/fefo-stock-rotation',
    title: 'FEFO vs FIFO: First Expired, First Out Stock Rotation | Spark',
    description:
      'What FEFO (first expired, first out) means, how it differs from FIFO stock rotation, and a free planner that shows which lots to pick and which will expire on the shelf.',
    lastModified: '2026-12-17',
    schema: [
      {
        '@type': 'WebApplication',
        '@id': `${SITE_URL}/fefo-stock-rotation/#calculator`,
        name: 'FEFO Stock Rotation Planner',
        url: `${SITE_URL}/fefo-stock-rotation/`,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Any',
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      buildFaqPageSchema(`${SITE_URL}/fefo-stock-rotation/#faq`, fefoFaqs),
    ],
  },
  {
    path: '/bin-location',
    title: 'Bin Location System: How to Name Warehouse Bins | Spark',
    description:
      'What a bin location is, how to set up a bin location naming system, and a free generator that builds every bin code for your aisles, racks, shelves and bins as a CSV.',
    lastModified: '2026-12-17',
    schema: [
      {
        '@type': 'WebApplication',
        '@id': `${SITE_URL}/bin-location/#calculator`,
        name: 'Bin Location Code Generator',
        url: `${SITE_URL}/bin-location/`,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Any',
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      buildFaqPageSchema(`${SITE_URL}/bin-location/#faq`, binFaqs),
    ],
  },
  {
    path: '/retail-inventory-method-calculator',
    title: 'Retail Inventory Method Calculator and Formula | Spark',
    description:
      'Free retail inventory method calculator: the cost-to-retail ratio, ending inventory at cost and cost of goods sold, with markdowns and the conventional (lower of cost or market) method.',
    lastModified: '2026-12-18',
    schema: [
      {
        '@type': 'WebApplication',
        '@id': `${SITE_URL}/retail-inventory-method-calculator/#calculator`,
        name: 'Retail Inventory Method Calculator',
        url: `${SITE_URL}/retail-inventory-method-calculator/`,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Any',
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      buildFaqPageSchema(`${SITE_URL}/retail-inventory-method-calculator/#faq`, retailMethodFaqs),
    ],
  },
  {
    path: '/inventory-reconciliation',
    title: 'Inventory Reconciliation: How to Reconcile Inventory (Free Sheet) | Spark',
    description:
      'How to reconcile inventory records to a physical count, step by step, with a free variance sheet for units, dollars, and net and gross variance.',
    lastModified: '2026-12-18',
    schema: [
      {
        '@type': 'WebApplication',
        '@id': `${SITE_URL}/inventory-reconciliation/#calculator`,
        name: 'Inventory Reconciliation Variance Sheet',
        url: `${SITE_URL}/inventory-reconciliation/`,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Any',
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      buildFaqPageSchema(`${SITE_URL}/inventory-reconciliation/#faq`, reconciliationFaqs),
    ],
  },
  {
    path: '/stock-ledger',
    title: 'Stock Ledger: Format, Columns and Free Ledger Builder | Spark',
    description:
      'What a stock ledger is, the columns it needs, and a free builder that keeps a running balance in units and value at average cost and downloads as a CSV.',
    lastModified: '2026-12-22',
    schema: [
      {
        '@type': 'WebApplication',
        '@id': `${SITE_URL}/stock-ledger/#calculator`,
        name: 'Stock Ledger Builder',
        url: `${SITE_URL}/stock-ledger/`,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Any',
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      buildFaqPageSchema(`${SITE_URL}/stock-ledger/#faq`, stockLedgerFaqs),
    ],
  },
  {
    path: '/kanban-inventory',
    title: 'Kanban Inventory System and Two-Bin Calculator | Spark',
    description:
      'How a kanban inventory system and the two-bin method work, with a free calculator for the number of kanban cards and the size of each bin.',
    lastModified: '2026-12-22',
    schema: [
      {
        '@type': 'WebApplication',
        '@id': `${SITE_URL}/kanban-inventory/#calculator`,
        name: 'Kanban Card and Two-Bin Calculator',
        url: `${SITE_URL}/kanban-inventory/`,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Any',
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      buildFaqPageSchema(`${SITE_URL}/kanban-inventory/#faq`, kanbanFaqs),
    ],
  },
  {
    path: '/price-list-template',
    title: 'Free Price List Template (Excel, CSV) for Wholesale | Spark',
    description:
      'Free price list template for wholesale and B2B: SKUs, units, list prices, a customer discount and quantity break prices. Build it online or download the Excel file.',
    lastModified: '2026-12-23',
    schema: [
      {
        '@type': 'DigitalDocument',
        '@id': `${SITE_URL}/price-list-template/#template`,
        name: 'Price List Template',
        url: `${SITE_URL}/templates/price-list-template.xlsx`,
        encodingFormat: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        isAccessibleForFree: true,
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      buildFaqPageSchema(`${SITE_URL}/price-list-template/#faq`, priceListFaqs),
    ],
  },
  {
    path: '/vendor-list-template',
    title: 'Free Vendor List Template and Vendor Scorecard (Excel) | Spark',
    description:
      'Free vendor list template with a supplier scorecard: contacts, terms, lead times and minimum orders, plus on-time, quality, lead time and price scores. Excel download.',
    lastModified: '2026-12-23',
    schema: [
      {
        '@type': 'DigitalDocument',
        '@id': `${SITE_URL}/vendor-list-template/#template`,
        name: 'Vendor List and Scorecard Template',
        url: `${SITE_URL}/templates/vendor-list-template.xlsx`,
        encodingFormat: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        isAccessibleForFree: true,
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      buildFaqPageSchema(`${SITE_URL}/vendor-list-template/#faq`, vendorFaqs),
    ],
  },
  {
    path: '/proforma-invoice-template',
    title: 'Free Proforma Invoice Template (Excel, PDF) | Spark',
    description:
      'Free proforma invoice template with tax, shipping, a deposit and the balance due. Print to PDF or download for Excel. Plus proforma vs commercial invoice.',
    lastModified: '2026-12-28',
    schema: [
      {
        '@type': 'DigitalDocument',
        '@id': `${SITE_URL}/proforma-invoice-template/#template`,
        name: 'Proforma Invoice Template',
        url: `${SITE_URL}/templates/proforma-invoice-template.xlsx`,
        encodingFormat: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        isAccessibleForFree: true,
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      buildFaqPageSchema(`${SITE_URL}/proforma-invoice-template/#faq`, proformaInvoiceFaqs),
    ],
  },
  {
    path: '/transfer-order-template',
    title: 'Transfer Order Template: Free Stock Transfer Form | Spark',
    description:
      'Free transfer order template and stock transfer form: move stock between locations with units, value in transit and sign-off at both ends. Excel and PDF.',
    lastModified: '2026-12-28',
    schema: [
      {
        '@type': 'DigitalDocument',
        '@id': `${SITE_URL}/transfer-order-template/#template`,
        name: 'Transfer Order Template',
        url: `${SITE_URL}/templates/transfer-order-template.xlsx`,
        encodingFormat: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        isAccessibleForFree: true,
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      buildFaqPageSchema(`${SITE_URL}/transfer-order-template/#faq`, transferOrderFaqs),
    ],
  },
  {
    path: '/rma-form',
    title: 'Free RMA Form Template (Excel, PDF) | Spark',
    description:
      'Free RMA form template: return merchandise authorization with reason codes, a restocking fee only on buyer-reason returns, and the credit due. Excel and PDF.',
    lastModified: '2026-12-29',
    schema: [
      {
        '@type': 'DigitalDocument',
        '@id': `${SITE_URL}/rma-form/#template`,
        name: 'RMA Form Template',
        url: `${SITE_URL}/templates/rma-form-template.xlsx`,
        encodingFormat: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        isAccessibleForFree: true,
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      buildFaqPageSchema(`${SITE_URL}/rma-form/#faq`, rmaFormFaqs),
    ],
  },
  {
    path: '/credit-memo-template',
    title: 'Free Credit Memo Template (Excel, PDF) | Spark',
    description:
      'Free credit memo template with discounts, tax and the balance left on the invoice. Plus what a credit memo is, the journal entry, and credit vs debit memo.',
    lastModified: '2026-12-29',
    schema: [
      {
        '@type': 'DigitalDocument',
        '@id': `${SITE_URL}/credit-memo-template/#template`,
        name: 'Credit Memo Template',
        url: `${SITE_URL}/templates/credit-memo-template.xlsx`,
        encodingFormat: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        isAccessibleForFree: true,
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      buildFaqPageSchema(`${SITE_URL}/credit-memo-template/#faq`, creditMemoFaqs),
    ],
  },
  {
    path: '/quote-template',
    title: 'Free Quote Template (Excel, PDF) | Spark',
    description:
      'Free quote template and price quotation format with line discounts, tax, shipping and a valid-until date. Print it as a PDF or download Excel. Plus quote vs estimate.',
    lastModified: '2026-12-30',
    schema: [
      {
        '@type': 'DigitalDocument',
        '@id': `${SITE_URL}/quote-template/#template`,
        name: 'Quote Template',
        url: `${SITE_URL}/templates/quote-template.xlsx`,
        encodingFormat: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        isAccessibleForFree: true,
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      buildFaqPageSchema(`${SITE_URL}/quote-template/#faq`, quoteFaqs),
    ],
  },
  {
    path: '/line-sheet-template',
    title: 'Free Line Sheet Template and Wholesale Order Form | Spark',
    description:
      'Free wholesale line sheet template with an order form: wholesale price, MSRP, case packs and minimums, with retail margin and keystone checks. Excel and PDF.',
    lastModified: '2026-12-30',
    schema: [
      {
        '@type': 'DigitalDocument',
        '@id': `${SITE_URL}/line-sheet-template/#template`,
        name: 'Line Sheet Template',
        url: `${SITE_URL}/templates/line-sheet-template.xlsx`,
        encodingFormat: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        isAccessibleForFree: true,
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      buildFaqPageSchema(`${SITE_URL}/line-sheet-template/#faq`, lineSheetFaqs),
    ],
  },
  {
    path: '/invoice-template',
    title: 'Free Invoice Template (Excel, PDF) | Spark',
    description:
      'Free invoice template: add lines, discounts, tax and shipping, pick Net 30 or other terms for the due date, and credit deposits. Print as a PDF or download Excel.',
    lastModified: '2026-12-31',
    schema: [
      {
        '@type': 'DigitalDocument',
        '@id': `${SITE_URL}/invoice-template/#template`,
        name: 'Invoice Template',
        url: `${SITE_URL}/templates/invoice-template.xlsx`,
        encodingFormat: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        isAccessibleForFree: true,
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      buildFaqPageSchema(`${SITE_URL}/invoice-template/#faq`, invoiceFaqs),
    ],
  },
  {
    path: '/commercial-invoice-template',
    title: 'Free Commercial Invoice Template (Excel, PDF) | Spark',
    description:
      'Free commercial invoice template for international shipping: HS codes, country of origin, Incoterms, freight, insurance and weights. Excel and PDF, plus what customs need.',
    lastModified: '2026-12-31',
    schema: [
      {
        '@type': 'DigitalDocument',
        '@id': `${SITE_URL}/commercial-invoice-template/#template`,
        name: 'Commercial Invoice Template',
        url: `${SITE_URL}/templates/commercial-invoice-template.xlsx`,
        encodingFormat: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        isAccessibleForFree: true,
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      buildFaqPageSchema(`${SITE_URL}/commercial-invoice-template/#faq`, commercialInvoiceFaqs),
    ],
  },
  {
    path: '/purchase-requisition-template',
    title: 'Free Purchase Requisition Template (Excel, PDF) | Spark',
    description:
      'Free purchase requisition template and form: request items with quantities, estimated costs and a reason, get approval, then issue a purchase order. Excel and PDF.',
    lastModified: '2026-12-15',
    schema: [
      {
        '@type': 'DigitalDocument',
        '@id': `${SITE_URL}/purchase-requisition-template/#template`,
        name: 'Purchase Requisition Template',
        url: `${SITE_URL}/templates/purchase-requisition-template.xlsx`,
        encodingFormat: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        isAccessibleForFree: true,
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      buildFaqPageSchema(`${SITE_URL}/purchase-requisition-template/#faq`, requisitionFaqs),
    ],
  },
  {
    path: '/tools',
    title: 'Free Inventory Tools: Calculators and Templates | Spark',
    description:
      'Free inventory calculators and templates: reorder point, safety stock, EOQ, turnover, DIO, FIFO and LIFO, UPC barcodes, purchase orders, packing slips and more.',
    lastModified: '2026-12-10',
    webPageType: 'CollectionPage',
  },
  {
    path: '/sitemap',
    title: 'Sitemap | Spark Inventory',
    description: 'Browse every public Spark Inventory product, solution, company, support, and legal page.',
    lastModified: '2026-09-17',
    webPageType: 'CollectionPage',
  },
  {
    path: '/chew-on-this-webinar',
    title: 'Webinar: The Inventory Ops You Should Have Automated by Now | Spark Inventory',
    description:
      'Free live webinar with Spark Inventory and Chew On This, December 2, 2026 at 2:00 PM CST: five inventory workflows Shopify brands still run by hand, with a live demo.',
    lastModified: '2026-11-12',
  },
  {
    path: '/sms-program',
    title: 'SMS Program Details | Spark Inventory',
    description:
      'Spark Inventory transactional SMS program details, message frequency, opt-in, STOP and HELP instructions, costs, and privacy information.',
    lastModified: '2026-08-24',
  },
  {
    path: '/connect-spark-to-your-assistant',
    title: 'Connect Spark Inventory to ChatGPT or Claude',
    description: 'Connect your Spark workspace to an AI assistant. Learn about setup, read and write access, data sharing, revocation, and troubleshooting.',
    lastModified: '2026-11-12',
  },
  {
    path: '/support',
    title: 'Support | Spark Inventory',
    description: 'Help and support resources for SPARK Intelligent Inventory.',
  },
  {
    path: '/privacy-policy',
    title: 'Privacy Policy | Spark Inventory',
    description: 'How SPARK Intelligent Inventory collects, uses, and protects your data.',
  },
  {
    path: '/terms-of-service',
    title: 'Terms of Service | Spark Inventory',
    description: 'The terms governing use of SPARK Intelligent Inventory.',
  },
  {
    path: '/app-privacy',
    title: 'App Privacy | Spark Inventory',
    description: 'Privacy details for the SPARK Inventory mobile and web apps.',
  },
  {
    path: '/data-safety',
    title: 'Data Safety | Spark Inventory',
    description: 'How SPARK Inventory handles, stores, and secures your business data.',
  },
  {
    path: '/eula',
    title: 'End User License Agreement | Spark Inventory',
    description: 'End user license agreement for SPARK Intelligent Inventory.',
  },
  {
    path: '/delete-account',
    title: 'Delete Your Account | Spark Inventory',
    description: 'How to delete your SPARK Inventory account and associated data.',
  },
];

export function findRouteMeta(pathname: string): RouteMeta | undefined {
  const normalized = pathname !== '/' && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
  return routeMeta.find((r) => r.path === normalized);
}
