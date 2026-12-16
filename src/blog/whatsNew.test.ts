import { describe, expect, it, vi } from 'vitest';
import { renderBlogIndex, articleUrl } from './soro';
import { updatePath, whatsNew } from './whatsNew';
import soroBlog from '../../netlify/edge-functions/soro-blog.ts';
import { routeMeta } from '../seo/routeMeta';

describe('Spark product update', () => {
  it('serves the static post and its social tags without fetching a Soro article', async () => {
    const url = articleUrl(whatsNew.slug);
    const next = vi.fn(async () => new Response('Prerendered update'));
    const res = await soroBlog(new Request(url + '?utm_source=news'), { next });
    expect(await res.text()).toBe('Prerendered update');
    const meta = routeMeta.find((route) => route.path + '/' === updatePath);
    expect(meta?.socialImage?.path).toBe(whatsNew.poster);
    expect(meta?.description).toBe(whatsNew.description);
    expect(meta?.schema).toContainEqual(
      expect.objectContaining({ '@type': 'VideoObject', duration: 'PT1M4S' }),
    );
  });

  it('normalizes links with no trailing slash and preserves campaign parameters', async () => {
    const next = vi.fn();
    const response = await soroBlog(new Request(articleUrl(whatsNew.slug).slice(0, -1) + '?utm_source=news'), {
      next,
    });
    expect(response.headers.get('location')).toBe(updatePath + '?utm_source=news');
    expect(next).not.toHaveBeenCalled();
  });

  it('keeps the full archive crawlable with plain article URLs and safe card text', () => {
    const articles = Array.from({ length: 81 }, (_, i) => ({
      id: String(i),
      slug: 'post-' + i,
      title: 'A & B',
      content: '',
      excerpt: '<demo> $&',
      image: 'https://example.org/img.jpg?a=1&b=2',
      publishedDate: '2026-12-14',
    }));
    const html = renderBlogIndex('<div id="soro-blog"></div>', articles);
    for (const post of articles) expect(html).toContain('href="/blog/' + post.slug + '/"');
    expect(html).toContain('A &amp; B');
    expect(html).toContain('&lt;demo&gt; $&amp;');
    expect(html).toContain('img.jpg?a=1&amp;b=2');
    expect(html).toContain('December 14, 2026');
  });
});
