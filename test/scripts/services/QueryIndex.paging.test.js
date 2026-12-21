/* eslint-disable no-unused-expressions */
/* global describe it beforeEach afterEach */

import { expect } from '@esm-bundle/chai';
import sinon from 'sinon';
import { clearQueryIndexCache, getQueryIndex } from '../../../scripts/services/QueryIndex.js';

/** Simulates the delivery of a query index, with a maximum number of rows per response. */
function stubQueryIndex(rowCount, maxRows, { failingOffset } = {}) {
  const rows = Array.from({ length: rowCount }, (_, i) => ({ path: `/speakers/speaker-${i}`, title: `Speaker ${i}` }));
  return sinon.stub(window, 'fetch').callsFake(async (url) => {
    const { searchParams } = new URL(url, window.location.origin);
    const offset = Number(searchParams.get('offset') ?? 0);
    const limit = Math.min(Number(searchParams.get('limit') ?? maxRows), maxRows);
    if (offset === failingOffset) {
      return new Response('', { status: 503 });
    }
    const data = rows.slice(offset, offset + limit);
    return Response.json({
      total: rowCount, offset, limit: data.length, data,
    });
  });
}

describe('services/QueryIndex - paging', () => {
  let fetchStub;

  beforeEach(() => clearQueryIndexCache());
  afterEach(() => {
    fetchStub.restore();
    clearQueryIndexCache();
  });

  async function assertAllRows(rowCount, expectedUrls) {
    fetchStub = stubQueryIndex(rowCount, 1000);
    const queryIndex = await getQueryIndex();
    expect(queryIndex.items.map((item) => item.path))
      .to.eql(Array.from({ length: rowCount }, (_, i) => `/speakers/speaker-${i}`));
    expect(fetchStub.args.map(([url]) => url)).to.eql(expectedUrls);
  }

  it('fetches the index only once if it fits into one response', async () => {
    await assertAllRows(962, ['/query-index.json']);
  });

  it('does not fetch another page if the first one is exactly full', async () => {
    await assertAllRows(1000, ['/query-index.json']);
  });

  it('fetches one more page', async () => {
    await assertAllRows(1001, ['/query-index.json', '/query-index.json?offset=1000&limit=1000']);
  });

  it('fetches several more pages and keeps the order', async () => {
    await assertAllRows(2500, [
      '/query-index.json',
      '/query-index.json?offset=1000&limit=1000',
      '/query-index.json?offset=2000&limit=1000',
    ]);
  });

  it('finds items of later pages', async () => {
    fetchStub = stubQueryIndex(1200, 1000);
    const queryIndex = await getQueryIndex();
    expect(queryIndex.getSpeaker('Speaker 1150', '/2027/')?.path).to.eq('/speakers/speaker-1150');
  });

  it('handles an empty index', async () => {
    await assertAllRows(0, ['/query-index.json']);
  });

  it('returns no items if the index is not available', async () => {
    fetchStub = stubQueryIndex(1200, 1000, { failingOffset: 0 });
    expect((await getQueryIndex()).items).to.be.empty;
    expect(fetchStub.callCount).to.eq(1);
  });

  it('keeps the other rows if a later page is not available', async () => {
    fetchStub = stubQueryIndex(2500, 1000, { failingOffset: 1000 });
    expect((await getQueryIndex()).items.length).to.eq(1500);
  });
});
