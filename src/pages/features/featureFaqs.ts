// FAQs for the mobile, signals, wholesale, and integrations pages. Each list is
// rendered on its page and emitted as FAQPage JSON-LD from routeMeta.ts, so the
// structured data always matches the visible answers.

export interface Faq {
  question: string;
  answer: string;
}

export const mobileFaqs: Faq[] = [
  {
    question: 'Does Spark Inventory have a mobile app?',
    answer: 'Yes. Spark Inventory Mobile runs on iPhone, iPad, and Android. Your team can receive, put away, pick, pack, ship, count, move, and adjust stock from the floor, and every scan updates the same inventory your plan and purchase orders use.',
  },
  {
    question: 'Which barcode scanners work with the Spark mobile app?',
    answer: 'You can scan with the phone camera, which reads UPC, EAN, Code 128, QR, DataMatrix, and more. Rugged handhelds such as Zebra and Sunmi devices work in keyboard mode.',
  },
  {
    question: 'Can I receive a purchase order on my phone?',
    answer: 'Yes. Open the purchase order, scan what arrived, and put it away to a bin. Short, over-received, and unlisted lines are flagged as you go, and a barcode the PO does not list can be received without leaving the dock.',
  },
  {
    question: 'Does the mobile app support picking and packing?',
    answer: 'Yes. Pickers work the pick list by scan or let Auto Pick fill the open lines, then scan each item into its package with UPC verification and ship out from the same flow.',
  },
  {
    question: 'Can I run in-store pickup from an iPad?',
    answer: 'Yes. The Pickup Monitor runs on a docked iPad with a live board of pickup orders, customer text threads, ready notifications, and printable pick tickets.',
  },
];

export const signalsFaqs: Faq[] = [
  {
    question: 'What is Spark Signal?',
    answer: 'Spark Signal is one inbox for what needs attention in your inventory. Spark watches stock, demand, suppliers, and sales channels, then turns what it finds into proposed actions with the evidence attached. You approve, prepare, dismiss, or undo each one on the web or from your phone.',
  },
  {
    question: 'What kinds of signals does Spark send?',
    answer: 'Reorder and backorder alerts, demand and velocity changes, expiring, stale, and slow-moving stock, Shopify and Amazon FBA quantity mismatches, supplier price changes, supplier emails about open purchase orders, invoice discrepancies, and receiving variances.',
  },
  {
    question: 'How do I create an inventory automation rule?',
    answer: 'Describe the rule in plain English and Spark drafts it. You set conditions and a schedule, run a dry run against your own data, and Spark checks it against your existing rules for conflicts before it goes live.',
  },
  {
    question: 'What is the difference between Observe, Propose, and Autopilot?',
    answer: 'Observe surfaces the signal in the feed without drafting an action. Propose drafts the action and waits for your approval. Autopilot drafts and runs the action, and you see the result already done. You can change the mode or turn a rule off at any time.',
  },
  {
    question: 'What is Text with Sparki?',
    answer: 'Text with Sparki lets owners and admins text Sparki, Spark Inventory’s AI assistant, questions about their account and get urgent alerts, a morning brief, an evening wrap, and a weekly pulse. Changes made by text need your reply with a code first. Text with Sparki is included on paid plans (from $149 a month).',
  },
];

export const wholesaleFaqs: Faq[] = [
  {
    question: 'Does Spark Inventory include a B2B wholesale store?',
    answer: 'Yes. Wholesale customers order from a branded store with your catalog, item pages, cart, and checkout, backed by the same stock Spark plans. You invite buyers and control what each member of a customer account can see and do.',
  },
  {
    question: 'What can suppliers do in the vendor portal?',
    answer: 'Invited suppliers log in to see the purchase orders and items you share with them, add shipping status and tracking, and request changes to dates or quantities. Your buyers review each change request before anything changes.',
  },
  {
    question: 'Does Spark support EDI?',
    answer: 'Yes. Spark exchanges purchase orders, invoices, and shipping notices with trading partners over EDI, with document and item mappings managed in Spark.',
  },
  {
    question: 'How does Spark match supplier invoices?',
    answer: 'Spark reads supplier invoices and flags discrepancies and unmatched invoices against your purchase orders and receipts.',
  },
];

export const integrationsFaqs: Faq[] = [
  {
    question: 'What does Spark Inventory integrate with?',
    answer: 'Spark connects to Shopify, Amazon Seller Central and FBA, WooCommerce, Square, Faire, Etsy, and Meta Commerce for sales; QuickBooks Online, Xero, and Zoho Books for accounting; Zoho Inventory for bringing your items over; ShipStation, Flexport, and EDI for shipping and trading partners; Spark Payments and Gmail; and Claude or ChatGPT over MCP.',
  },
  {
    question: 'Does Spark sync inventory with Shopify?',
    answer: 'Yes. Spark brings in Shopify products, stock, and sales history, syncs inventory at the location level, and alerts you when Shopify and Spark quantities drift apart.',
  },
  {
    question: 'Which accounting systems does Spark connect to?',
    answer: 'QuickBooks Online, Xero, and Zoho Books. Spark sends invoices, bills, credit notes, and other accounting documents, with a sync history you can check. QuickBooks can also bring in sales and purchase history, and Zoho Books can bring in your items.',
  },
  {
    question: 'Can I connect my own AI assistant to Spark?',
    answer: 'Yes. Claude, ChatGPT, or another approved assistant connects to Spark over MCP, with read-only or read and write access that you control.',
  },
  {
    question: 'What if my system is not listed?',
    answer: 'Ask the Spark team about NetSuite, BigCommerce, Walmart, ShipBob, or any other system you use.',
  },
];

export const demandForecastingFaqs: Faq[] = [
  {
    question: 'What forecasting methods does Demand ESP use?',
    answer: 'Demand ESP uses statistical methods matched to each item’s demand pattern: simple exponential smoothing for steady demand, damped Holt for trending demand, Holt-Winters for seasonal demand, and TSB for intermittent demand. It compares the eligible methods on the item’s own recent months and keeps the most accurate one, or the month by month median of them when that beats every single method.',
  },
  {
    question: 'How does Demand ESP handle stockouts?',
    answer: 'A month an item was out of stock understates demand. Demand ESP counts the days each warehouse actually had the item in stock and scales that month’s sales up to what it would have sold, so the forecast is not dragged down by lost sales.',
  },
  {
    question: 'How much sales history do I need?',
    answer: 'Three complete months of sales are enough for a forecast. With six months or more, Demand ESP fits each method’s parameters to the item, and with a year or more it can find the item’s own seasonality. Newer items can borrow the seasonal shape of similar items.',
  },
  {
    question: 'Can I forecast a product that has not sold yet?',
    answer: 'Yes. A new item can start from a lookalike group of similar items or from a reference item you choose, and you can add a launch curve or a demand signal for what you expect.',
  },
  {
    question: 'Is there a free plan?',
    answer: 'Yes. Businesses under $150K in annual revenue get the full Spark platform free (including per-SKU forecasts, purchasing, warehousing, manufacturing BOMs, and unlimited users) with a limited monthly Sparki allowance. Paid plans start at $149 a month based on annual revenue (or 30% off annually for a limited time), unlock full Sparki AI and Text with Sparki, and include a 14-day free trial.',
  },
];

export const textWithSparkiFaqs: Faq[] = [
  {
    question: 'What is Text with Sparki?',
    answer: 'Text with Sparki lets owners and admins text Sparki, Spark Inventory’s AI assistant and the same Sparki as in the app. They ask about their stock, sales, and purchase orders, get urgent alerts and daily summaries, and approve changes by replying to a text. Sparki is an AI, not a person.',
  },
  {
    question: 'What can I ask Sparki by text?',
    answer: 'Anything you would ask Sparki in the app about your account, such as what needs reordering, how much of an item is on hand, or where a purchase order stands. You can also ask it to draft a purchase order, a transfer, a stock adjustment, or a sales order.',
  },
  {
    question: 'Can Sparki change my data without asking?',
    answer: 'No. On an alert, reply yes to approve the change it names, or no to dismiss it. For anything Sparki drafts, it texts you the full change, and nothing happens until you reply yes. Deleting, cancelling, issuing an invoice, or messaging someone outside your team is never done on the first yes: Sparki texts the full details and waits for another. If a reply could mean more than one item, Sparki asks which one. A draft expires after 15 minutes. If the item changed before you confirmed, nothing is done.',
  },
  {
    question: 'Which texts does Sparki send?',
    answer: 'Urgent alerts as they happen, a morning brief at 8 AM, an evening wrap at 6 PM, and a weekly pulse on Mondays, all in your local time. You choose which ones you get, the topics you want alerts about, your quiet hours, and the most texts per day. Texts are SMS, and Sparki can also send MMS picture messages, such as a product photo or a sales chart, when you ask for one.',
  },
  {
    question: 'Who can use Text with Sparki?',
    answer: 'Account owners and admins with a US mobile number. You turn it on in Spark under Profile, then SMS, by verifying your number and agreeing to the program terms.',
  },
  {
    question: 'How much does Text with Sparki cost?',
    answer: 'Text with Sparki is included on paid plans (from $149 a month), with no extra charge from Spark for texts. Message and data rates from your carrier may apply.',
  },
  {
    question: 'How do I stop the texts?',
    answer: 'Reply STOP at any time, or turn Text with Sparki off in your profile. Reply HELP for support.',
  },
];

export function buildFaqPageSchema(id: string, faqs: readonly Faq[]) {
  return {
    '@type': 'FAQPage',
    '@id': id,
    mainEntity: faqs.map(({ question, answer }) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: { '@type': 'Answer', text: answer },
    })),
  };
}
