export interface Connector {
  /** Stable id used in ?integration=, the signup URL, and analytics. */
  slug: string;
  name: string;
  description: string;
  /** What the connector does in Spark today, from the description and the FAQ. Facts only. */
  syncs: string[];
  /** White logo in public/logos; connectors without one get a lettermark. */
  logo?: string;
  mark?: string;
}

export interface ConnectorGroup {
  id: string;
  label: string;
  intro: string;
  connectors: Connector[];
}

// Live connectors only. Each line says what the connector does in Spark today;
// systems that are only available on request are listed in the closing note.
export const groups: ConnectorGroup[] = [
  {
    id: 'sales-channels',
    label: 'Sales channels',
    intro: 'Stores and marketplaces feed sales and stock into one plan.',
    connectors: [
      {
        slug: 'shopify',
        name: 'Shopify',
        logo: '/logos/shopify-2 1.svg',
        description: 'Products, stock, and sales history, with location-level inventory sync and alerts when Shopify and Spark quantities drift apart.',
        syncs: ['Products, stock, and sales history come into Spark', 'Inventory syncs at the location level', 'Alerts when Shopify and Spark quantities drift apart'],
      },
      {
        slug: 'spark-pickup-shopify',
        name: 'Spark Pickup for Shopify',
        mark: 'SP',
        description: 'Shoppers pick a pickup store and time in your Shopify store, and the orders flow into Spark’s Pickup Monitor.',
        syncs: ['Shoppers pick a pickup store and time in your Shopify store', 'Pickup orders flow into Spark’s Pickup Monitor'],
      },
      {
        slug: 'amazon',
        name: 'Amazon Seller Central and FBA',
        logo: '/logos/amazon.svg',
        description: 'Products, stock, and sales from Amazon, with alerts when FBA quantities and Spark disagree.',
        syncs: ['Products, stock, and sales come in from Amazon', 'Alerts when FBA quantities and Spark disagree'],
      },
      {
        slug: 'woocommerce',
        name: 'WooCommerce',
        logo: '/logos/woocommerce (2).svg',
        description: 'Products and sales from your WooCommerce store.',
        syncs: ['Products come in from your WooCommerce store', 'Sales come in from your WooCommerce store'],
      },
      {
        slug: 'square',
        name: 'Square',
        logo: '/logos/Square_Logo_2025_White.svg',
        description: 'Products and sales from Square Online.',
        syncs: ['Products come in from Square Online', 'Sales come in from Square Online'],
      },
      {
        slug: 'faire',
        name: 'Faire',
        mark: 'F',
        description: 'Products, stock, and wholesale orders from Faire.',
        syncs: ['Products and stock come in from Faire', 'Wholesale orders come in from Faire'],
      },
      {
        slug: 'etsy',
        name: 'Etsy',
        mark: 'E',
        description: 'Products and sales from your Etsy shop.',
        syncs: ['Products come in from your Etsy shop', 'Sales come in from your Etsy shop'],
      },
      {
        slug: 'meta-commerce',
        name: 'Meta Commerce',
        logo: '/logos/meta 1.svg',
        description: 'Products and sales from Facebook and Instagram shops.',
        syncs: ['Products and sales come in from Facebook shops', 'Products and sales come in from Instagram shops'],
      },
    ],
  },
  {
    id: 'accounting',
    label: 'Accounting',
    intro: 'Spark sends the documents. Your books stay the record.',
    connectors: [
      {
        slug: 'quickbooks-online',
        name: 'QuickBooks Online',
        logo: '/logos/quickbooks.svg',
        description: 'Bring in sales and purchase history, and send invoices, bills, credit notes, and vendor credits to QuickBooks.',
        syncs: ['Sales and purchase history come into Spark', 'Spark sends invoices and bills to QuickBooks', 'Spark sends credit notes and vendor credits to QuickBooks'],
      },
      {
        slug: 'xero',
        name: 'Xero',
        mark: 'X',
        description: 'Send Spark’s accounting documents to Xero, with a sync history you can check.',
        syncs: ['Spark sends invoices, bills, credit notes, and other accounting documents to Xero', 'A sync history you can check', 'Your books stay the record'],
      },
      {
        slug: 'zoho-books',
        name: 'Zoho Books',
        logo: '/logos/Zoho-Books-logo 2.svg',
        description: 'Bring in your Zoho Books items, and send Spark’s accounting documents to Zoho Books with a sync history you can check.',
        syncs: ['Your Zoho Books items come into Spark, matched to the ones you already have by SKU', 'Spark sends invoices, bills, credit notes, and other accounting documents to Zoho Books', 'A sync history you can check'],
      },
    ],
  },
  {
    id: 'inventory-systems',
    label: 'Inventory systems',
    intro: 'Bring your catalog over from the system you use today.',
    connectors: [
      {
        slug: 'zoho-inventory',
        name: 'Zoho Inventory',
        mark: 'ZI',
        description: 'Connect Zoho Inventory and Spark imports your items, matched to the ones you already have by SKU.',
        syncs: ['Your Zoho Inventory items come into Spark', 'Items you already have are matched by SKU, not duplicated', 'Run it with Zoho Books connected too, and each product comes in once'],
      },
    ],
  },
  {
    id: 'shipping',
    label: 'Shipping and trading partners',
    intro: 'Labels, inbound freight, and partner documents without leaving Spark.',
    connectors: [
      {
        slug: 'shipstation',
        name: 'ShipStation',
        logo: '/logos/logo-ss-primary-rgb-1-1 1.svg',
        description: 'Shipping rates, labels, voids, and tracking from inside your ship lists.',
        syncs: ['Shipping rates and labels from inside your ship lists', 'Void labels without leaving Spark', 'Tracking on your shipments'],
      },
      {
        slug: 'flexport',
        name: 'Flexport',
        mark: 'Fx',
        description: 'Create inbound shipping plans from transfer orders and track receiving automatically.',
        syncs: ['Inbound shipping plans created from transfer orders', 'Receiving tracked automatically'],
      },
      {
        slug: 'edi',
        name: 'EDI',
        logo: '/logos/edi 1.svg',
        description: 'Exchange purchase orders, invoices, and shipping notices with trading partners.',
        syncs: ['Purchase orders exchanged with trading partners', 'Invoices exchanged with trading partners', 'Shipping notices exchanged with trading partners'],
      },
    ],
  },
  {
    id: 'payments-email',
    label: 'Payments and email',
    intro: 'Get paid on invoices and keep supplier email in the loop.',
    connectors: [
      {
        slug: 'spark-payments',
        name: 'Spark Payments',
        mark: '$',
        description: 'Accept card and ACH payments on invoices, with surcharging support.',
        syncs: ['Card and ACH payments on invoices', 'Surcharging support'],
      },
      {
        slug: 'gmail',
        name: 'Gmail',
        mark: 'G',
        description: 'Capture order and supplier emails from a connected inbox, and send customer emails from your own address.',
        syncs: ['Order and supplier emails captured from a connected inbox', 'Customer emails sent from your own address'],
      },
    ],
  },
  {
    id: 'ai-assistants',
    label: 'AI assistants',
    intro: 'Bring the assistant your team already uses.',
    connectors: [
      {
        slug: 'claude-chatgpt',
        name: 'Claude and ChatGPT',
        mark: 'AI',
        description: 'Connect your own AI assistant to Spark over MCP, with read-only or read and write access that you control.',
        syncs: ['Claude, ChatGPT, or another approved assistant connects to Spark over MCP', 'Read-only or read and write access that you control'],
      },
    ],
  },
];

export const allConnectors: (Connector & { category: string })[] = groups.flatMap((group) =>
  group.connectors.map((connector) => ({ ...connector, category: group.id })),
);

export const connectorCount = allConnectors.length;

export function findConnector(slug: string | null): (Connector & { category: string }) | undefined {
  return slug ? allConnectors.find((connector) => connector.slug === slug) : undefined;
}
