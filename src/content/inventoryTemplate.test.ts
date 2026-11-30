import { describe, expect, it } from 'vitest';
import csv from '../../public/templates/inventory-list-template.csv?raw';
import { inventoryTemplatePreview, needsReorder } from './inventoryTemplate';

describe('inventory template', () => {
  it('flags reorder at or below the reorder point, like the spreadsheet', () => {
    expect(needsReorder(35, 80)).toBe(true);
    expect(needsReorder(80, 80)).toBe(true);
    expect(needsReorder(84, 60)).toBe(false);
  });

  it('previews the same example rows as the CSV download', () => {
    const rows = csv.trim().split('\n').slice(1);
    expect(rows).toHaveLength(inventoryTemplatePreview.length);
    inventoryTemplatePreview.forEach((row, index) => {
      expect(rows[index].startsWith(`${row.sku},`)).toBe(true);
      expect(rows[index]).toContain(`,${row.onHand},`);
      expect(rows[index]).toContain(`,${row.reorderPoint},`);
    });
  });
});
