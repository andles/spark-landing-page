// Content for /integrations/zapier/. Mirrors spark-monorepo docs/zapier.md and
// the zapier-app definitions; change them together.

export const zapierTriggers = [
  { name: 'New Sales Order', what: 'Fires for each new sales order in Spark, with its lines.', access: 'Read' },
  { name: 'Sales Order Status Changed', what: 'Fires when a sales order moves to a new status, whatever changed it (a person, a rule or a channel sync). Optionally only for one status.', access: 'Read' },
  { name: 'Purchase Order Received', what: 'Fires when a purchase order is fully received, with ordered and received quantities.', access: 'Read' },
  { name: 'New Reorder Alert', what: 'Fires when an item reaches or falls below its reorder point.', access: 'Read' },
] as const;

export const zapierActions = [
  { name: 'Create Sales Order', what: 'Creates a sales order for a store and customer, with lines by SKU. Leaves an editable draft unless you choose to submit it.', access: 'Write + sales orders' },
  { name: 'Create or Update Item', what: 'Matches an item by SKU and updates it, or creates it when the SKU is new.', access: 'Write' },
  { name: 'Adjust Stock', what: 'Adds or removes units, or sets a counted on-hand quantity, for a SKU in a warehouse.', access: 'Write + inventory' },
] as const;

export const zapierSearches = [
  { name: 'Find Item', what: 'Finds an item by its exact SKU, with stock on hand. Can create the item when none is found.', access: 'Read (Write to create)' },
  { name: 'Find Sales Order', what: 'Finds a sales order by its number.', access: 'Read' },
] as const;

export const zapierFaqs = [
  {
    question: 'What is the difference between Read and Write access?',
    answer: 'Read lets Zaps use triggers and searches. Write also allows actions. Create Sales Order needs the sales orders capability and Adjust Stock needs the inventory capability; an admin ticks these on the consent screen. Create or Update Item needs Write only.',
  },
  {
    question: 'How quickly do triggers fire?',
    answer: 'Spark triggers are polling triggers. Zapier checks for new records every 1 to 15 minutes, depending on your Zapier plan, and fires once for each record it has not seen before.',
  },
  {
    question: 'Is there a limit on how many records a trigger picks up?',
    answer: 'Each check returns up to the 100 newest records. If more than 100 new records arrive between two checks, the oldest of them will not fire. Sales Order Status Changed looks at status changes from the last 24 hours.',
  },
  {
    question: 'Can a retried Zap step create a duplicate order or stock movement?',
    answer: 'No. Every action carries an idempotency key built from the Zap, the step and its input, kept for 7 days, so a retry returns the original result instead of writing twice. If two different runs could have identical input, map the trigger’s ID into the Unique ID field so each run is kept apart.',
  },
  {
    question: 'Does Zapier get around my workspace’s rules?',
    answer: 'No. Each action runs through the same checks as Spark’s own tools: the connection’s access and capabilities, your roles and approval rules, and validation. A submitted sales order still goes to approval if your workspace requires it.',
  },
  {
    question: 'How do I disconnect Zapier?',
    answer: 'Remove the connection in Zapier, or revoke it in Spark’s connected apps settings. Revoking it in Spark stops every Zap that uses it straight away.',
  },
  {
    question: 'What happens when a step fails?',
    answer: 'Spark returns a plain error that Zapier shows on the run: invalid input, missing access or capability, a record that was not found, a conflict, or a rate limit. If the connection has expired or been revoked, Zapier asks you to reconnect.',
  },
] as const;
