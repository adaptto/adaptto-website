/* global describe it */

import { loadHeaderPage, assertHeader, assertMainNavigation } from './header-test-utils.js';

// DA/Experience Workspace markup: top-level nav items are wrapped in an extra <p>
await loadHeaderPage('/test/blocks/header/nav-da.plain.html');

describe('blocks/header (DA markup)', () => {
  it('Header', assertHeader);
  it('Main Navigation', assertMainNavigation);
});
