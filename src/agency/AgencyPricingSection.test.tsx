import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import AgencyPricingSection from './AgencyPricingSection';
import { includedFeatureGroups, revenueBands, trialLifecycleSteps } from './pricingData';

function decodeHtml(markup: string): string {
  return markup.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
}

describe('AgencyPricingSection', () => {
  it('renders the homepage unified cardless trial flow, annual 20%-to-30% toggle, and all 8 revenue bands', () => {
    const html = decodeHtml(
      renderToStaticMarkup(
        <MemoryRouter>
          <AgencyPricingSection />
        </MemoryRouter>,
      ),
    );

    for (const step of trialLifecycleSteps) {
      expect(html).toContain(step.title);
    }

    for (const band of revenueBands) {
      expect(html).toContain(band.shortLabel);
    }

    expect(html).toContain('Monthly');
    expect(html).toContain('Annual');
    expect(html).toContain('20%');
    expect(html).toContain('30% off');
    expect(html).toContain('Limited time');
    // Opens on the smallest paid band: $149 monthly, $104 billed annually.
    expect(html).toContain('$149');
    expect(html).toContain('$104');
    expect(html).toContain('All prices in US dollars (USD).');
    expect(html).toContain('Book a demo');
    expect(html).not.toContain('Most popular');

    expect(html).toContain(
      'href="https://app.sparkinventory.com/sign-up?source=home_pricing&utm_content=home_pricing"',
    );
    expect(html).toContain('Start 14-day free trial');
    expect(html).toContain('href="/pricing/"');
    expect(html).not.toContain('id="revenue-bands"');
  });

  it('renders the full revenue bands table with annual savings and 6 shared feature groups on /pricing/', () => {
    const html = decodeHtml(
      renderToStaticMarkup(
        <MemoryRouter initialEntries={['/pricing/']}>
          <AgencyPricingSection detailed />
        </MemoryRouter>,
      ),
    );

    expect(html).toContain('id="revenue-bands"');
    expect(html).toContain('Annual rate (30% off)');
    expect(html).toContain('$104');
    expect(html).toContain('$1,399');
    for (const group of includedFeatureGroups) {
      expect(html).toContain(group.title);
    }
    expect(html).toContain(
      'href="https://app.sparkinventory.com/sign-up?source=pricing_page&utm_content=pricing_page"',
    );
  });
});
