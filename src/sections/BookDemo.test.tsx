import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import html from '../../index.html?raw';
import { HeroDemoFormNextGen } from './BookDemo';

// Netlify Forms only keeps fields it saw in the static form in index.html, so
// the hidden copy there must name the same fields the React form submits.

function formFieldNames(markup: string, formName: string): string[] {
  const start = markup.indexOf(`<form name="${formName}"`);
  if (start === -1) throw new Error(`no <form name="${formName}"> in markup`);
  const form = markup.slice(start, markup.indexOf('</form>', start));
  const names = [...form.matchAll(/<input\b[^>]*\bname="([^"]+)"/g)].map((match) => match[1]);
  return names.filter((name) => name !== 'form-name').sort();
}

describe('Book Demo Netlify form', () => {
  it('is declared in static HTML so Netlify registers it at deploy time', () => {
    expect(html).toMatch(/<form name="demo-request" data-netlify="true" hidden>/);
  });

  it('declares the same fields the React form submits', () => {
    const reactFields = formFieldNames(renderToStaticMarkup(<HeroDemoFormNextGen />), 'demo-request');
    expect(reactFields).toEqual(['company', 'email']);
    expect(formFieldNames(html, 'demo-request')).toEqual(reactFields);
  });
});
