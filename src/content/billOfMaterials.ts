// Bill of materials math for the free BOM template page. Every value is typed
// in by the visitor; nothing here is Spark data.
//
// Quantity per unit with scrap = quantity per × (1 + scrap % ÷ 100), the same
// meaning Spark gives scrap (5 means 5% extra material).
// Material cost per finished unit = Σ quantity with scrap × component unit cost.

export interface BomLine {
  sku: string;
  description: string;
  /** Quantity of this component in one finished unit. */
  quantityPer: number;
  unit: string;
  unitCost: number;
  /** Extra material lost in production, as a percent of quantity per. */
  scrapPct: number;
  /** Optional stock on hand. NaN when left blank. */
  onHand: number;
}

export interface BomLineResult {
  sku: string;
  description: string;
  unit: string;
  quantityPerWithScrap: number;
  /** Quantity needed for the whole build. */
  requiredForBuild: number;
  costPerFinishedUnit: number;
  extendedCost: number;
  /** Null when on hand is blank. */
  shortfall: number | null;
  /** Finished units this component's stock covers. Null when on hand is blank. */
  buildableFromStock: number | null;
}

export interface BomResult {
  lines: BomLineResult[];
  materialCostPerUnit: number;
  laborOverheadPerUnit: number;
  totalCostPerUnit: number;
  totalCostForBuild: number;
  buildQuantity: number;
  /** Finished units the stock on hand can make. Null unless every counted line has on hand filled in. */
  maxBuildable: number | null;
  /** Index into lines of the component that limits the build, when maxBuildable is known. */
  limitingLine: number | null;
}

const amount = (value: number) => (typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : 0);
const optional = (value: number) => (typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : null);
/** Floors after nudging away float noise, so 0.3 ÷ 0.1 counts as 3, not 2. */
const floorUnits = (value: number) => Math.floor(value + 1e-9);

/**
 * Blank or negative numbers count as zero, so a half-filled line never turns
 * a total into NaN. Lines with no quantity per are left out of the build
 * check: they consume nothing.
 */
export function calculateBom(lines: readonly BomLine[], buildQuantity: number, laborOverheadPerUnit: number): BomResult {
  const build = amount(buildQuantity);
  const results = lines.map((line): BomLineResult => {
    const scrap = Math.min(amount(line.scrapPct), 100);
    const perWithScrap = amount(line.quantityPer) * (1 + scrap / 100);
    const required = perWithScrap * build;
    const onHand = optional(line.onHand);
    return {
      sku: line.sku,
      description: line.description,
      unit: line.unit,
      quantityPerWithScrap: perWithScrap,
      requiredForBuild: required,
      costPerFinishedUnit: perWithScrap * amount(line.unitCost),
      extendedCost: required * amount(line.unitCost),
      shortfall: onHand === null ? null : Math.max(0, required - onHand),
      buildableFromStock: onHand === null || perWithScrap === 0 ? null : floorUnits(onHand / perWithScrap),
    };
  });

  const counted = results.map((line, index) => ({ line, index })).filter(({ line }) => line.quantityPerWithScrap > 0);
  let maxBuildable: number | null = null;
  let limitingLine: number | null = null;
  if (counted.length > 0 && counted.every(({ line }) => line.buildableFromStock !== null)) {
    for (const { line, index } of counted) {
      if (maxBuildable === null || (line.buildableFromStock as number) < maxBuildable) {
        maxBuildable = line.buildableFromStock;
        limitingLine = index;
      }
    }
  }

  const materialCostPerUnit = results.reduce((sum, line) => sum + line.costPerFinishedUnit, 0);
  const labor = amount(laborOverheadPerUnit);
  return {
    lines: results,
    materialCostPerUnit,
    laborOverheadPerUnit: labor,
    totalCostPerUnit: materialCostPerUnit + labor,
    totalCostForBuild: (materialCostPerUnit + labor) * build,
    buildQuantity: build,
    maxBuildable,
    limitingLine,
  };
}

/** What a usable BOM carries, shown as a checklist on the page. */
export const bomFields = [
  { name: 'Finished good, SKU and revision', why: 'Which product the recipe makes, and which version of it, so an old BOM is never built by mistake.' },
  { name: 'Component SKU or part number', why: 'The code your stock and your suppliers use, so the right part is picked and reordered.' },
  { name: 'Description', why: 'A plain name for each part, so the person building it can check what they picked.' },
  { name: 'Quantity per finished unit', why: 'How much of the component goes into one unit, the number every material plan multiplies.' },
  { name: 'Unit of measure', why: 'Each, ounces, pounds, feet or liters. 0.5 means nothing without it.' },
  { name: 'Unit cost', why: 'What one unit of the component costs, so you can cost the finished good.' },
  { name: 'Scrap or waste %', why: 'The extra material lost to trimming, spills and rejects, so you buy enough.' },
  { name: 'Component type or level', why: 'Raw material, packaging or sub-assembly, so a multi-level product can be planned level by level.' },
  { name: 'Supplier', why: 'Who you buy the component from, so shortages turn into purchase orders quickly.' },
] as const;

export const bomFaqs = [
  {
    question: 'What is a bill of materials?',
    answer: 'A bill of materials (BOM) is the recipe for a product: every raw material, component, sub-assembly and piece of packaging that goes into one finished unit, with the quantity of each. Manufacturers use it to cost the product, to work out what to buy before a production run, and to take components out of stock as finished goods are made.',
  },
  {
    question: 'What should a bill of materials include?',
    answer: 'At least the finished good and its revision, and for each component: the SKU or part number, a description, the quantity per finished unit, the unit of measure and the unit cost. Most BOMs also carry a scrap percentage, a component type or level, the supplier, and notes for the person building it.',
  },
  {
    question: 'How do you make a bill of materials in Excel?',
    answer: 'Put the finished good, its SKU, revision and build quantity at the top. Below it, add one row per component with columns for SKU, description, quantity per unit, unit, unit cost and scrap %. Add formulas for quantity with scrap (quantity × (1 + scrap %)), quantity for the build, and extended cost, then sum the cost column for the cost per finished unit. The free template on this page has all of this built in.',
  },
  {
    question: 'How do you calculate the cost of a bill of materials?',
    answer: 'Multiply each component’s quantity per unit, including scrap, by its unit cost, then add the lines up. That is the material cost of one finished unit. Add labor and overhead per unit for the full cost. For example, 0.5 lb of wax at $2.10 a pound with 3% scrap costs 0.515 × 2.10 = about $1.08 per unit.',
  },
  {
    question: 'What is the difference between a single-level and a multi-level BOM?',
    answer: 'A single-level BOM lists only the parts that go straight into the finished good. A multi-level, or indented, BOM also breaks each sub-assembly down into its own parts, level by level. Use a multi-level BOM when you make sub-assemblies yourself, so that buying and production plans reach the raw materials at the bottom.',
  },
  {
    question: 'How do you account for scrap in a BOM?',
    answer: 'Add a scrap percentage to each component that loses material in production. Quantity needed = quantity per unit × (1 + scrap % ÷ 100) × units to build. With 5% scrap, 100 units that each need 1 label call for 105 labels. Base the percentage on what your production records show, and review it as the process improves.',
  },
  {
    question: 'What is the difference between a BOM and a kit?',
    answer: 'Both list components, but a BOM usually describes something you make, where components are consumed in production and become a new finished good. A kit or bundle is often a group of finished items sold together. See how to track kits and bundles on the kitting inventory page.',
  },
  {
    question: 'What is the difference between an engineering BOM and a manufacturing BOM?',
    answer: 'An engineering BOM (EBOM) describes the product as designed, part by part. A manufacturing BOM (MBOM) describes how it is actually built and bought: it adds packaging, consumables, scrap allowances and sub-assemblies in the order they are made. Inventory and purchasing should run on the manufacturing BOM.',
  },
  {
    question: 'How does Spark Inventory handle bills of materials?',
    answer: 'Spark stores multi-level BOMs with each component’s quantity per unit, unit of measure and scrap percentage, with sub-assemblies, phantom BOMs and optional lines, and labor or overhead as non-stock lines. For a manufacturing order, Spark works out the materials it needs, nets them against stock on hand and open purchase orders, and drafts purchase orders for what is short, one per supplier.',
  },
] as const;
