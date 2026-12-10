import { describe, expect, it } from 'vitest';
import { routeMeta } from '../seo/routeMeta';
import { featuredTools, freeTools } from './freeTools';

describe('freeTools', () => {
  it('links only to pages that exist', () => {
    for (const tool of freeTools) {
      expect(routeMeta.some((meta) => `${meta.path}/` === tool.href), tool.href).toBe(true);
    }
  });

  it('lists every calculator and template page', () => {
    const toolPaths = routeMeta
      .map((meta) => `${meta.path}/`)
      .filter((path) => /-(calculator|template|generator)\/$/.test(path));
    for (const path of toolPaths) {
      expect(freeTools.some((tool) => tool.href === path), path).toBe(true);
    }
  });

  it('keeps the footer short', () => {
    expect(featuredTools.length).toBeLessThanOrEqual(6);
  });
});
