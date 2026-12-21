import sinon from 'sinon';

/**
 * Waits until section is in status 'loaded';
 * @param {Element} section
 */
export async function sectionLoaded(section) {
  return new Promise((resolve) => {
    // wait for section to finish loading
    const check = setInterval(() => {
      if (section.dataset.sectionStatus === 'loaded') {
        clearInterval(check);
        resolve();
      }
    }, 100);
  });
}

/**
 * Waits until block is in status 'loaded';
 * @param {Element} section
 */
export async function blockLoaded(section) {
  return new Promise((resolve) => {
    // wait for section to finish loading
    const check = setInterval(() => {
      if (section.dataset.blockStatus === 'loaded') {
        clearInterval(check);
        resolve();
      }
    }, 100);
  });
}

/**
 * Pause execution for given amount of time.
 * @param {number} time Time (ms)
 */
export async function sleep(time = 1000) {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(true);
    }, time);
  });
}

/**
 * Stubs window.fetch method to redirect URLs matching keys
 * in the given map to other URLs given as map values.
 * @param {object} urlMap Maps requested URLs to other URLs.
 * @returns Sinon Stub
 */
export function stubFetchUrlMap(urlMap) {
  const originalFetch = window.fetch;
  const stub = sinon.stub(window, 'fetch');
  stub.callsFake((input) => {
    let url;
    if (input instanceof Request) {
      url = input.url;
    } else {
      url = input;
    }
    let urlToUse = url;
    const replaceUrl = urlMap[url];
    if (replaceUrl) {
      urlToUse = replaceUrl;
    }
    return originalFetch(urlToUse);
  });
  return stub;
}

/**
 * Sets window.location.href by replacing state in history.
 * @param {string} href
 */
export function setWindowLocationHref(href) {
  window.history.replaceState(null, null, href);
}

/**
 * Converts rows of a schedule sheet that contains all times to the format used for planning:
 * Start is a text, and only given if it is not the end of the previous row. End is always empty.
 * @param {object[]} rows Rows with all times as float date values
 * @returns {object[]} Rows with format used for planning
 */
export function toPlannedScheduleRows(rows) {
  const toMinutes = (value) => Math.round((Number.parseFloat(value) - 25569) * 24 * 60);
  return rows.map((row, index) => {
    const previous = rows[index - 1];
    const start = toMinutes(row.Start);
    const isCalculated = previous?.Day === row.Day && toMinutes(previous.End) === start;
    const startText = new Date(start * 60 * 1000).toISOString().substring(0, 16).replace('T', ' ');
    return { ...row, Start: isCalculated ? '' : startText, End: '' };
  });
}
