/* global describe it */

import { loadFooterPage, assertFooterNav, assertFooterText } from './footer-test-utils.js';

// DA/Experience Workspace markup: column headings are wrapped in an extra <p>
await loadFooterPage('/test/blocks/footer/footer-da.plain.html');

describe('blocks/footer (DA markup)', () => {
  it('Footer Nav', assertFooterNav);
  it('Footer Text', assertFooterText);
});
