import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SORO_SIGHTINGS_URL } from './soro';
import { reportSoroSighting } from './soroSighting';

const sendBeacon = vi.fn();
const fetchMock = vi.fn();
const body = JSON.stringify({ url: 'https://sparkinventory.com/blog/' });

const visit = (origin: string, pathname = '/blog/') => vi.stubGlobal('window', { location: { origin, pathname } });

beforeEach(() => {
  sendBeacon.mockReset().mockReturnValue(true);
  fetchMock.mockReset().mockResolvedValue(undefined);
  vi.stubGlobal('navigator', { sendBeacon });
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => vi.unstubAllGlobals());

describe('reportSoroSighting', () => {
  it('sends Soro the page address in the shape its own script uses', () => {
    visit('https://sparkinventory.com');
    reportSoroSighting();
    expect(SORO_SIGHTINGS_URL).toMatch(/^https:\/\/app\.trysoro\.com\/api\/embed\/[0-9a-f-]{36}\/sightings$/);
    expect(sendBeacon).toHaveBeenCalledExactlyOnceWith(SORO_SIGHTINGS_URL, body);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('falls back to fetch when the beacon is refused or missing', () => {
    visit('https://sparkinventory.com');
    sendBeacon.mockReturnValue(false);
    reportSoroSighting();
    vi.stubGlobal('navigator', {});
    reportSoroSighting();
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock).toHaveBeenCalledWith(SORO_SIGHTINGS_URL, expect.objectContaining({ method: 'POST', body, mode: 'no-cors' }));
  });

  it('stays silent on previews and local builds', () => {
    for (const origin of ['http://localhost:5173', 'https://deploy-preview-1--spark.netlify.app']) {
      visit(origin);
      reportSoroSighting();
    }
    expect(sendBeacon).not.toHaveBeenCalled();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('never throws into the page', () => {
    visit('https://sparkinventory.com');
    sendBeacon.mockImplementation(() => {
      throw new Error('blocked');
    });
    expect(reportSoroSighting).not.toThrow();
  });
});
