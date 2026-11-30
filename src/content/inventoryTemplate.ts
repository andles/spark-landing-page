// Content for the free inventory template page. The downloads are built by
// scripts/templates/inventory_template.py; keep the column list in step.

export const INVENTORY_TEMPLATE_XLSX = '/templates/inventory-template.xlsx';
export const INVENTORY_TEMPLATE_CSV = '/templates/inventory-list-template.csv';

export const inventoryTemplateColumns = [
  { name: 'SKU', why: 'A unique code for each item. Everything else hangs off it, so never reuse one.' },
  { name: 'Item name and category', why: 'What the item is and how you group it, so you can filter and sort.' },
  { name: 'Location / bin', why: 'Where it sits, so a count or a pick goes to the right shelf.' },
  { name: 'Qty on hand', why: 'Units you have right now. Update it after every delivery, sale and count.' },
  { name: 'Unit and unit cost', why: 'Each, case or pack, and what one costs you. Use the landed cost, freight included.' },
  { name: 'Stock value', why: 'Fills in itself: quantity × unit cost. The total sits under the column.' },
  { name: 'Reorder point and reorder qty', why: 'The level that tells you to order, and how much to order when you do.' },
  { name: 'Supplier and lead time', why: 'Who you buy from and how many days delivery takes, which sets the reorder point.' },
  { name: 'Reorder?', why: 'Fills in itself: REORDER, with the row in red, once stock is at or below the reorder point.' },
] as const;

/** Illustrative rows shown in the on-page preview; same as the download. */
export const inventoryTemplatePreview = [
  { sku: 'MUG-12', name: 'Ceramic mug, 12 oz', onHand: 84, unitCost: 3.4, reorderPoint: 60 },
  { sku: 'BOX-S', name: 'Gift box, small', onHand: 35, unitCost: 0.85, reorderPoint: 80 },
  { sku: 'TEA-EB', name: 'Loose tea, English breakfast 100 g', onHand: 140, unitCost: 4.1, reorderPoint: 50 },
] as const;

/** Same rule as the spreadsheet's Reorder? column. */
export const needsReorder = (onHand: number, reorderPoint: number) => onHand <= reorderPoint;

export const inventoryTemplateFaqs = [
  {
    question: 'Is this inventory template free?',
    answer: 'Yes. Download the Excel workbook or the CSV and use it as you like. No sign-up is needed.',
  },
  {
    question: 'What is in the inventory template?',
    answer: 'Three sheets. Inventory list has one row per item with stock value and a reorder flag that work out themselves. Count sheet compares expected and counted quantities and shows the variance in units and dollars. How to use explains each column.',
  },
  {
    question: 'Can I use it in Google Sheets?',
    answer: 'Yes. In Google Sheets choose File, Import, Upload and pick the Excel file. The formulas and the red reorder highlighting carry over. It also opens in Excel, Numbers and LibreOffice. The CSV holds the list columns only, without formulas, for apps that import CSV.',
  },
  {
    question: 'How do I set the reorder point in the template?',
    answer: 'Reorder point = average daily sales × supplier lead time in days + safety stock. An item that sells 4 a day with a 21-day lead time and 20 units of safety stock reorders at 4 × 21 + 20 = 104. The free reorder point calculator works it out for you.',
  },
  {
    question: 'How do I keep an inventory spreadsheet accurate?',
    answer: 'Record every delivery, sale, return and write-off the day it happens, and count a few items every week instead of everything once a year. Use the Count sheet to find variances, then fix the cause, such as a receipt that was never entered, not just the number.',
  },
  {
    question: 'When should I move from a spreadsheet to inventory software?',
    answer: 'When you sell on more than one channel, have more than one location, or spend hours a week updating quantities and working out what to order. A spreadsheet only knows what you type in; inventory software updates stock from your sales channels and forecasts what to buy.',
  },
  {
    question: 'Can I import this spreadsheet into Spark Inventory?',
    answer: 'Yes. Upload the file when you set up Spark and the import maps your columns to Spark’s fields, so you do not have to retype anything. Spark then forecasts each SKU and recommends what to reorder, free for one user.',
  },
] as const;
