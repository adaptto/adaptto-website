/**
 * @param {Element} element
 * @param {...string} tagNames
 * @returns {boolean} true if element has one of the tag names, and only a single child node.
 */
function isSingleChildWrapper(element, ...tagNames) {
  return element.childNodes.length === 1 && tagNames.includes(element.tagName);
}

/**
 * @param {HTMLAnchorElement} a
 */
function decorateButton(a) {
  const up = a.parentElement;
  const twoup = up.parentElement;
  if (isSingleChildWrapper(up, 'P', 'DIV')) {
    a.className = 'button'; // default
    up.classList.add('button-container');
  } else if (isSingleChildWrapper(up, 'STRONG') && isSingleChildWrapper(twoup, 'P')) {
    a.className = 'button primary';
    twoup.classList.add('button-container');
  } else if (isSingleChildWrapper(up, 'EM') && isSingleChildWrapper(twoup, 'P')) {
    a.className = 'button secondary';
    twoup.classList.add('button-container');
  }
}

/**
 * Decorates paragraphs containing a single link as buttons.
 * This is the "classic" auto-buttonization that was part of aem.js until v3.0.0.
 * It is kept as project code because existing content and styles rely on it
 * (see AEM-BOILERPLATE-SYNC.md).
 * - Link as only child of a paragraph/div: `a.button`
 * - Bold link as only content of a paragraph: `a.button.primary`
 * - Italic link as only content of a paragraph: `a.button.secondary`
 * The paragraph gets the class `button-container`.
 * Links in list items are never decorated: DA wraps the content of list items in a paragraph
 * in nested lists, and in the visual editor of the Experience Workspace.
 * @param {Element} element container element
 */
// eslint-disable-next-line import/prefer-default-export
export function decorateButtons(element) {
  element.querySelectorAll('a').forEach((a) => {
    a.title = a.title || a.textContent;
    if (a.href !== a.textContent && !a.querySelector('img') && !a.closest('li')) {
      decorateButton(a);
    }
  });
}
