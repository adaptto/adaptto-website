/* global describe it */

import { loadHeaderPage, assertHeader, assertMainNavigation } from './header-test-utils.js';

await loadHeaderPage('/test/blocks/header/nav.plain.html');

describe('blocks/header', () => {
  it('Header', assertHeader);
  it('Main Navigation', assertMainNavigation);
});
