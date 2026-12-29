export const homeFaqs = [
  {
    question: "What does Spark do with my customers' personal information?",
    answer:
      "Spark does not sell your data, does not give workspace or Shopify customer data to advertising partners, and does not use it to train AI foundation models. Customer names, contact details, and addresses are used to run your orders and inventory. Some features send information to our AI providers, OpenAI and Anthropic. By default, Spark masks the email addresses and phone numbers it recognizes first; customer and supplier names are sent as written unless your workspace has imported Amazon orders. Data is encrypted in transit and at rest. See sparkinventory.com/security for details.",
  },
  {
    question: 'Is Spark a forecasting tool or a full inventory management system?',
    answer:
      'Spark is a full inventory management platform with AI demand forecasting built in. It brings stock, orders, purchasing, warehousing, reporting, and accounting workflows together, then turns your sales history into reorder recommendations and draft purchase orders.',
  },
  {
    question: 'Which sales channels and accounting tools does Spark connect to?',
    answer:
      'Spark is for operators who want stock, purchase orders, invoices, and forecasts in one place, with or without a storefront. Connect Shopify and Amazon when they are part of your operation. Spark can also use wholesale, accounting, marketplace, warehouse, ERP, and file-based data.',
  },
  {
    question: 'How long does setup take?',
    answer:
      'Start by telling Sparki what you are moving, or connect your own AI assistant through Spark MCP. The agent inspects what already exists, profiles and maps the source data, validates every row, asks only when a real judgment call is needed, and shows the exact import for approval. Bring spreadsheets or live store connections into the same guided workflow.',
  },
  {
    question: "What does Spark's AI actually automate?",
    answer:
      'Spark forecasts demand by SKU, flags changing sales velocity, recommends what to reorder and when, and drafts purchase orders with quantities and reasoning. Your team stays in control: review, adjust, and approve before anything is sent.',
  },
  {
    question: 'Can I start before choosing a paid plan?',
    answer:
      'Yes. Everyone starts with a 14-day full-access free trial with no credit card required. Once you connect your sales channels, Spark calculates your trailing 12-month revenue tier automatically. After 14 days, accounts under $150K roll onto the Free plan ($0/mo with a limited monthly Sparki allowance) automatically, while accounts at $150K and above add a card for their matched plan (starting at $149/mo, or $104/mo billed annually with our limited-time 30% discount) or pause cleanly with zero charges.',
  },
  {
    question: 'Who is Spark best for?',
    answer:
      'Spark is a fit for operators running inventory across wholesale, multiple warehouses, or a mix of channels, with or without a storefront. It is also a fit for manufacturers that need bills of materials and production visibility tied to live stock.',
  },
] as const;
