// The one list of Spark's free calculators, templates and guides. The /tools/
// hub, the footer's Free tools column, the header menu and the HTML sitemap
// all read from it, so a new tool page is added here once instead of to each.

export type FreeToolGroup = 'calculator' | 'template' | 'guide';

export interface FreeTool {
  href: string;
  label: string;
  description: string;
  group: FreeToolGroup;
  /** Shown in the footer and header. Keep this to about six tools. */
  featured?: boolean;
  /** Short name for the footer's Free tools column. */
  footerLabel?: string;
}

export const freeTools: readonly FreeTool[] = [
  { href: '/retail-inventory-method-calculator/', label: 'Retail inventory method calculator', description: 'Ending inventory at cost from retail prices', group: 'calculator' },
  { href: '/reorder-point-calculator/', label: 'Reorder point calculator', description: 'When to reorder, with lead time and safety stock', group: 'calculator', featured: true, footerLabel: 'Reorder Point' },
  { href: '/safety-stock-calculator/', label: 'Safety stock calculator', description: 'Safety stock from service level and Z score', group: 'calculator', featured: true, footerLabel: 'Safety Stock' },
  { href: '/eoq-calculator/', label: 'EOQ calculator', description: 'Economic order quantity and ordering cost', group: 'calculator', featured: true, footerLabel: 'EOQ' },
  { href: '/inventory-turnover-calculator/', label: 'Inventory turnover calculator', description: 'Turnover ratio and days in inventory', group: 'calculator', featured: true, footerLabel: 'Inventory Turnover' },
  { href: '/days-inventory-outstanding-calculator/', label: 'Days inventory outstanding calculator', description: 'DIO and the cash conversion cycle', group: 'calculator' },
  { href: '/fifo-lifo-calculator/', label: 'FIFO and LIFO calculator', description: 'COGS under FIFO, LIFO and weighted average', group: 'calculator' },
  { href: '/markup-calculator/', label: 'Markup calculator', description: 'Price, markup and margin', group: 'calculator', featured: true, footerLabel: 'Markup' },
  { href: '/sell-through-rate-calculator/', label: 'Sell-through rate calculator', description: 'Sell-through rate and weeks to sell out', group: 'calculator' },
  { href: '/weeks-of-supply-calculator/', label: 'Weeks of supply calculator', description: 'Weeks and days of supply', group: 'calculator' },
  { href: '/ending-inventory-calculator/', label: 'Ending inventory calculator', description: 'Ending inventory, COGS and average inventory', group: 'calculator' },
  { href: '/landed-cost-calculator/', label: 'Landed cost calculator', description: 'Freight, duty and cost per unit', group: 'calculator' },
  { href: '/gmroi-calculator/', label: 'GMROI calculator', description: 'Gross margin return on inventory', group: 'calculator' },
  { href: '/inventory-carrying-cost-calculator/', label: 'Carrying cost calculator', description: 'Carrying cost rate and holding cost', group: 'calculator' },
  { href: '/inventory-shrinkage-calculator/', label: 'Shrinkage calculator', description: 'Shrinkage and shrinkage rate', group: 'calculator' },
  { href: '/lead-time-calculator/', label: 'Lead time calculator', description: 'Lead time, lead time demand and arrival date', group: 'calculator' },
  { href: '/fill-rate-calculator/', label: 'Fill rate calculator', description: 'Unit, line and order fill rate', group: 'calculator' },
  { href: '/stock-to-sales-ratio-calculator/', label: 'Stock to sales ratio calculator', description: 'Stock-to-sales and inventory-to-sales', group: 'calculator' },
  { href: '/inventory-write-off-calculator/', label: 'Inventory write-off calculator', description: 'Write-off, write-down and the journal entry', group: 'calculator' },
  { href: '/upc-barcode-generator/', label: 'UPC barcode generator', description: 'UPC-A and EAN-13 barcodes with check digit', group: 'calculator', featured: true, footerLabel: 'UPC Barcodes' },
  { href: '/wholesale-price-calculator/', label: 'Wholesale price calculator', description: 'Wholesale and retail price from cost or MSRP', group: 'calculator' },
  { href: '/inventory-template/', label: 'Inventory template', description: 'Excel and Google Sheets inventory list', group: 'template' },
  { href: '/purchase-order-template/', label: 'Purchase order template', description: 'Excel and PDF purchase order', group: 'template' },
  { href: '/sales-order-template/', label: 'Sales order template', description: 'Excel and PDF sales order', group: 'template' },
  { href: '/packing-slip-template/', label: 'Packing slip template', description: 'Excel and PDF packing slip', group: 'template' },
  { href: '/purchase-requisition-template/', label: 'Purchase requisition template', description: 'Excel and PDF requisition form with approval', group: 'template' },
  { href: '/price-list-template/', label: 'Price list template', description: 'Excel price list with discounts and breaks', group: 'template' },
  { href: '/vendor-list-template/', label: 'Vendor list template', description: 'Excel vendor list and supplier scorecard', group: 'template' },
  { href: '/proforma-invoice-template/', label: 'Proforma invoice template', description: 'Excel and PDF proforma with deposit', group: 'template' },
  { href: '/transfer-order-template/', label: 'Transfer order template', description: 'Stock transfer form for Excel and PDF', group: 'template' },
  { href: '/rma-form/', label: 'RMA form', description: 'Return authorization with reasons and restocking fee', group: 'template' },
  { href: '/credit-memo-template/', label: 'Credit memo template', description: 'Excel and PDF credit memo against an invoice', group: 'template' },
  { href: '/quote-template/', label: 'Quote template', description: 'Excel and PDF price quote with discounts and an expiry date', group: 'template' },
  { href: '/line-sheet-template/', label: 'Line sheet template', description: 'Wholesale line sheet and order form with margin and minimum checks', group: 'template' },
  { href: '/invoice-template/', label: 'Invoice template', description: 'Excel and PDF invoice with due date, deposits and balance due', group: 'template' },
  { href: '/commercial-invoice-template/', label: 'Commercial invoice template', description: 'Customs invoice with HS codes, origin, Incoterms and weights', group: 'template' },
  { href: '/goods-received-note-template/', label: 'Goods received note template', description: 'Excel and PDF GRN', group: 'template' },
  { href: '/bill-of-materials-template/', label: 'Bill of materials template', description: 'Excel BOM with cost per unit', group: 'template' },
  { href: '/what-is-inventory-management/', label: 'Inventory management guide', description: 'The operating model and the metrics', group: 'guide' },
  { href: '/perpetual-vs-periodic-inventory/', label: 'Perpetual vs periodic inventory', description: 'The two systems compared, with a calculator', group: 'guide' },
  { href: '/what-is-a-backorder/', label: 'What is a backorder?', description: 'Backorders explained, with a ship date estimator', group: 'guide' },
  { href: '/fefo-stock-rotation/', label: 'FEFO stock rotation', description: 'FEFO vs FIFO, with a lot picking planner', group: 'guide' },
  { href: '/bin-location/', label: 'Bin location system', description: 'Bin naming guide and code generator', group: 'guide' },
  { href: '/inventory-reconciliation/', label: 'Inventory reconciliation', description: 'Reconciliation steps and a variance sheet', group: 'guide' },
  { href: '/stock-ledger/', label: 'Stock ledger', description: 'Ledger format and a running-balance builder', group: 'guide' },
  { href: '/kanban-inventory/', label: 'Kanban inventory system', description: 'Kanban card and two-bin calculator', group: 'guide' },
  { href: '/cycle-counting/', label: 'Cycle counting', description: 'Guide and cycle count planner', group: 'guide' },
  { href: '/research/stockouts-hidden-demand/', label: 'Stockout research', description: 'How much demand stockouts hide', group: 'guide' },
];

export const freeToolGroups: { group: FreeToolGroup; title: string; blurb: string }[] = [
  { group: 'calculator', title: 'Calculators', blurb: 'Formulas worked out for you, with the math shown.' },
  { group: 'template', title: 'Templates', blurb: 'Fill in online and print, or download the Excel file.' },
  { group: 'guide', title: 'Guides and research', blurb: 'How the methods work, and what the data says.' },
];

export const featuredTools = freeTools.filter((tool) => tool.featured);
export const calculatorCount = freeTools.filter((t) => t.group === 'calculator').length;
export const templateCount = freeTools.filter((t) => t.group === 'template').length;
