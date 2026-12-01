/* eslint-disable no-unused-expressions */
/* global describe it */

import { readFile } from '@web/test-runner-commands';
import { expect } from '@esm-bundle/chai';
import { setWindowLocationHref, sleep, stubFetchUrlMap } from '../../scripts/test-utils.js';

// simulate current talk and redirect some fetch calls to mock data
// uses the DA/Experience Workspace markup, where top-level nav items are
// wrapped in an extra <p> element
setWindowLocationHref('/2021/');
stubFetchUrlMap({
  '/2021/nav.plain.html': '/test/blocks/header/nav-da.plain.html',
  '/query-index.json': '/test/test-data/query-index-sample.json',
});

document.body.innerHTML = await readFile({ path: '../../scripts/body.html' });

await import('../../../scripts/scripts.js');
await sleep();

describe('blocks/header (DA markup)', () => {
  it('Main Navigation', async () => {
    const mainNav = document.querySelector('header nav');
    expect(mainNav).to.exist;

    const navItems = mainNav.querySelectorAll(':scope > ul > li');
    expect(navItems.length).to.eq(4);

    // extra <p> wrapping of top-level nav items must be unwrapped
    expect(mainNav.querySelectorAll('li > p').length, 'li > p').to.eq(0);

    const homeLink = navItems[0].querySelector(':scope > a');
    expect(homeLink).to.exist;
    expect(homeLink.href).to.eq('http://localhost:2000/2021/');

    // submenu items are not wrapped in <p> and must stay untouched
    const conferenceSubmenu = navItems[1].querySelector(':scope > ul');
    expect(conferenceSubmenu).to.exist;
    expect(conferenceSubmenu.querySelectorAll('li > a').length, 'submenu links').to.eq(2);

    // archive links dynamically added
    const archiveLinks = navItems[3].querySelectorAll(':scope > ul > li > a');
    expect(archiveLinks.length, 'archiveLinks').to.eq(7);
    expect(archiveLinks[0].href).to.equal('http://localhost:2000/2021/archive');
    expect(archiveLinks[1].href).to.equal('http://localhost:2000/2021/');
    expect(archiveLinks[1].textContent).to.equal('adaptTo() 2021');
    expect(archiveLinks[2].href).to.equal('http://localhost:2000/2020/');
    expect(archiveLinks[2].textContent).to.equal('adaptTo() 2020');

    // navigation buttons (direct <p> children of the nav, not inside <li>)
    const buttonsContainer = mainNav.querySelector('.buttons-container');
    expect(buttonsContainer).to.exist;
    const buttons = buttonsContainer.querySelectorAll('.button-container');
    expect(buttons.length).to.eq(2);
  });
});
