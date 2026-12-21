/* global describe it */

import { loadFooterPage, assertFooterNav, assertFooterText } from './footer-test-utils.js';

await loadFooterPage('/test/blocks/footer/footer.plain.html');

describe('blocks/footer', () => {
  it('Footer Nav', assertFooterNav);
  it('Footer Text', assertFooterText);
});
