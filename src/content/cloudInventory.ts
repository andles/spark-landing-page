// Copy for /cloud-inventory-management-software/, the buying page for the US
// searches "cloud based inventory management" and its variants (Semrush US,
// Dec 29 2026: "cloud based inventory management system" about 1,300 a month;
// Search Console US, Sep 29 to Dec 28 2026: about 4,400 impressions across
// the "cloud" queries, average position 24 to 45). Those impressions went to
// the Soro post /blog/cloud-based-inventory-management/, which now redirects
// here (see MOVED_ARTICLES in src/blog/soro.ts) so the two cannot compete.
//
// Google ranks "how to choose" guides and "best cloud inventory software"
// lists for these searches, so this page explains the category, compares
// cloud tools with sourced prices (alternativesData.ts), and shows how Spark
// does each part. Spark facts come from pricingData.ts and the feature pages.
// No outcome metrics: see AGENTS.md "Marketing evidence". The FAQs are also
// emitted as FAQPage JSON-LD from routeMeta.ts.
import type { Faq } from '../pages/features/featureFaqs';

/** How a cloud inventory system fits between the tools a business already uses. */
export const cloudSystemParts = [
  {
    title: 'Sales channels feed it',
    body: 'Orders from your store, marketplaces, and wholesale accounts flow in through integrations, so sold units come off available stock without anyone typing them.',
  },
  {
    title: 'Stock is tracked by location',
    body: 'Each warehouse, store, or 3PL keeps its own on-hand, allocated, and incoming quantities, so you can see what is free to sell where.',
  },
  {
    title: 'Purchasing and receiving update the same record',
    body: 'When a purchase order is received, available stock rises and the incoming quantity falls. Nobody reconciles two files.',
  },
  {
    title: 'Accounting stays in step',
    body: 'Inventory value and cost of goods sold post to your accounting software as they happen, instead of being rebuilt at month end.',
  },
  {
    title: 'Planning runs on top',
    body: 'The better systems forecast demand for each SKU and recommend what to reorder, how much, and when, from the same live data.',
  },
] as const;

/** Cloud next to on-premise inventory software, one row per question. */
export const cloudVersusOnPremise = [
  {
    question: 'Where does it run?',
    cloud: 'On the provider’s servers. You use it in a browser or a phone app.',
    onPremise: 'On your own computers or server, usually in the office.',
  },
  {
    question: 'What does it cost up front?',
    cloud: 'Usually nothing. You pay a monthly or annual subscription.',
    onPremise: 'A license, the hardware to run it, and installation.',
  },
  {
    question: 'Who installs updates?',
    cloud: 'The provider, automatically.',
    onPremise: 'Your team or an IT consultant, who also tests them.',
  },
  {
    question: 'Can you use it away from the office?',
    cloud: 'Yes, anywhere with an internet connection.',
    onPremise: 'Usually only on the office network or over a VPN.',
  },
  {
    question: 'How does it connect to your store and books?',
    cloud: 'Prebuilt connections to sales channels and accounting software.',
    onPremise: 'Often custom integration work, or files moved by hand.',
  },
] as const;

/** Questions to ask on a demo or free trial. */
export const cloudBuyingChecklist = [
  {
    title: 'Does it connect to every place you sell?',
    body: 'Check your store, each marketplace, wholesale, and your accounting software. A missing connection means someone exports and imports by hand every week.',
  },
  {
    title: 'Does it separate available from incoming stock?',
    body: 'You need on-hand, allocated, and incoming quantities by location, with expected arrival dates, or the system cannot tell you what is really free to sell.',
  },
  {
    title: 'Does it plan the buy, or only count?',
    body: 'A reorder point says an item is low. A per-SKU demand forecast with your real supplier lead times says how much to order and when, and it should end in a purchase order you approve.',
  },
  {
    title: 'What does each plan cap?',
    body: 'Look at users, monthly orders, locations, SKUs, and integrations, then price the plan you would need next year, not this month.',
  },
  {
    title: 'What does setup cost?',
    body: 'Some vendors require a paid onboarding or implementation package. Ask what it costs and whether you can import your items and sales history yourself.',
  },
  {
    title: 'Who can see and change what?',
    body: 'Ask how access is controlled for each person, how data is protected in transit, and what happens to your data if you leave.',
  },
] as const;

export const cloudInventoryFaqs: Faq[] = [
  {
    question: 'What is cloud-based inventory management?',
    answer: 'Cloud-based inventory management is software that tracks stock, orders, and purchasing in a system hosted online, so every person and sales channel works from the same live numbers in a browser or phone app. There is nothing to install on an office computer, and stock updates as sales, receipts, and transfers happen.',
  },
  {
    question: 'What is the best cloud-based inventory management system for a small business?',
    answer: 'It depends on what the system has to do. Spark Inventory fits product businesses that want each purchase order planned from a demand forecast: it tracks stock across locations and channels, forecasts every SKU, and drafts the purchase order for you to approve. It is free under $150K annual revenue and paid plans start at $149 a month, with unlimited users on every plan. Zoho Inventory has a low entry price, inFlow fits barcode-driven stock control, and Katana fits manufacturers that want the vendor to build their setup.',
  },
  {
    question: 'How much does cloud inventory software cost?',
    answer: 'Most cloud inventory tools charge a monthly subscription. On vendor pricing pages checked December 30, 2026, Zoho Inventory’s paid plans run $29 to $249 a month, inFlow starts at $99 a month for two team members, Fishbowl Inventory starts at $229 a month for two users, and Spark Inventory is free under $150K annual revenue with paid plans from $149 a month and unlimited users. Check per-user fees, order caps, and required onboarding packages before you compare.',
  },
  {
    question: 'Is cloud inventory software secure?',
    answer: 'A cloud system keeps your data on the provider’s servers instead of one office computer, so a lost laptop or failed hard drive does not take your records with it. Ask each vendor how access is controlled for each user and how data is protected. In Spark, workspace administrators manage who is invited and their roles, data is encrypted in transit, and AI assistants you connect can be limited to read-only access.',
  },
  {
    question: 'Is there a free cloud inventory management system?',
    answer: 'Yes. Spark Inventory is free for businesses under $150K in annual revenue, with every feature, unlimited users, and a limited monthly Sparki allowance, with no time limit. Zoho Inventory’s free plan covers 50 orders a month for one user, and Katana’s free plan covers up to 30 SKUs.',
  },
  {
    question: 'Does cloud inventory software work on a phone?',
    answer: 'Most do. Spark Inventory Mobile runs on iPhone, iPad, and Android, and lets you receive, pick, pack, count, and move stock by scanning barcodes with the phone camera or a rugged scanner.',
  },
  {
    question: 'Can I move from spreadsheets or an on-premise system?',
    answer: 'Yes. In Spark you import items and sales history from a CSV or XLSX file, or connect a supported source such as Shopify, Amazon, WooCommerce, Square, or QuickBooks Online. Sparki, or your own AI assistant over MCP, maps and validates the import for you to approve, with no onboarding fee.',
  },
];
