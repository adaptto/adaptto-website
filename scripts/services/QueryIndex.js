import { getFetchCacheOptions } from '../utils/fetch.js';
import { getDocumentName, getPathName, isUrlOrPath } from '../utils/path.js';
import QueryIndexItem from './QueryIndexItem.js';

const siteRootRegex = /^\/\d\d\d\d\/$/;
const speakerPathRegex = /^\/speakers\/.*$/;
const talkPageRegex = /^\/\d\d\d\d\/schedule\/.+$/;
const defaultMetaImage = '/default-meta-image.png?width=1200&format=pjpg&optimize=medium';
let queryIndexInstancePromise;

/**
 * Gets a distinct list of speaker names/references from all talks in given year,
 * sorted by their resolved display name.
 * @param {QueryIndex} queryIndex Query index
 * @param {RegExp} pathFilter Talk path filter
 * @param {string} siteRootPath Site root path
 */
function getFilteredDistinctSortedTalkSpeakers(queryIndex, pathFilter, siteRootPath) {
  const speakerSet = new Set();
  queryIndex.items.filter((item) => pathFilter.exec(item.path))
    .forEach((item) => {
      item.getSpeakers().forEach((speaker) => speakerSet.add(speaker));
    });
  return Array.from(speakerSet).sort((speaker1, speaker2) => {
    const title1 = queryIndex.getSpeaker(speaker1, siteRootPath)?.title ?? speaker1;
    const title2 = queryIndex.getSpeaker(speaker2, siteRootPath)?.title ?? speaker2;
    return title1.localeCompare(title2);
  });
}

/**
 * Gets the speaker item variant matching to the given year, if multiple ones
 * are matching for the same speaker name.
 * Background: Speaker details and affiliation may change over years. This method
 * always picks the best match for the requested year.
 * @param {QueryIndexItem[]} speakerItems Matching speaker items
 * @param {string} siteRootPath Site root path
 * @return {QueryIndexItem} Best-matching speaker item
 */
function getMatchingSpeakerVariant(speakerItems, siteRootPath) {
  if (speakerItems.length === 0) {
    return undefined;
  }
  if (speakerItems.length === 1) {
    return speakerItems[0];
  }

  const year = Number.parseInt(siteRootPath.substring(1, siteRootPath.length - 1), 10);
  // sort by uptoyear, with entry without uptoyear coming last
  speakerItems.sort((a, b) => {
    if (!a.uptoyear) {
      return 1;
    }
    if (!b.uptoyear) {
      return -1;
    }
    return a.uptoyear - b.uptoyear;
  });
  return speakerItems.find((item) => !item.uptoyear || item.uptoyear >= year);
}

/**
 * Helper for getting information about published pages and metadata.
 */
export default class QueryIndex {
  /** @type {QueryIndexItem[]} */
  items;

  /**
   * @param {QueryIndexItem[]} items data array from query-index.json
   */
  constructor(items) {
    this.items = items;
  }

  /**
   * Get query index item by path.
   * @param {string} path Item path
   * @returns {QueryIndexItem} Item or undefined
   */
  getItem(path) {
    return this.items.find((item) => item.path === path);
  }

  /**
   * Get all web site root pages (for each yearly edition), newest first.
   * @returns {QueryIndexItem[]} Query index items pointing to web site roots.
   */
  getAllSiteRoots() {
    return this.items
      .filter((item) => item.path && siteRootRegex.exec(item.path))
      .sort((item1, item2) => item2.path.localeCompare(item1.path));
  }

  /**
   * Get query index item for speaker for given year.
   * @param {string} pathOrName Speaker name or speaker document name or speaker path
   * @param {string} siteRootPath Site root path of current year
   * @returns {QueryIndexItem} Item or undefined
   */
  getSpeaker(pathOrName, siteRootPath) {
    if (isUrlOrPath(pathOrName)) {
      const path = getPathName(pathOrName);
      if (speakerPathRegex.exec(path)) {
        return this.getItem(path);
      }
    }
    const matchingSpeakers = this.items
      .filter((item) => speakerPathRegex.exec(item.path))
      // check real speaker name or page document name
      .filter((item) => (item.title === pathOrName) || (getDocumentName(item.path) === pathOrName));
    return getMatchingSpeakerVariant(matchingSpeakers, siteRootPath);
  }

  /**
   * Get a distinct sorted list of all speakers of main talks in given year.
   * @param {string} siteRootPath Site root path
   * @returns {string[]} Speaker names
   */
  getTalkSpeakerNames(siteRootPath) {
    const pathFilter = new RegExp(`^${siteRootPath}schedule/[^/]+$`);
    return getFilteredDistinctSortedTalkSpeakers(this, pathFilter, siteRootPath);
  }

  /**
   * Get a distinct sorted list of all speakers of lightning talks in given year.
   * Speakers that also are in the list of main talk speakers are not included.
   * @param {string} siteRootPath Site root path
   * @returns {string[]} Speaker names
   */
  getLightningTalkSpeakerNames(siteRootPath) {
    // lightning talks are always stored at sub pages one level deeper than the main talks
    const pathFilter = new RegExp(`^${siteRootPath}schedule/[^/]+/[^/]+$`);
    const lightningTalkSpeakerNames = getFilteredDistinctSortedTalkSpeakers(
      this,
      pathFilter,
      siteRootPath,
    );

    // subtract main talk speaker names
    const talkSpeakerNames = this.getTalkSpeakerNames(siteRootPath);
    return lightningTalkSpeakerNames.filter((speaker) => !talkSpeakerNames.includes(speaker));
  }

  /**
   * Get all talk items, sorted descending by year, ascending by title.
   */
  getAllTalks() {
    return this.items
      .filter((item) => talkPageRegex.exec(item.path))
      .sort((talk1, talk2) => {
        const year1 = talk1.path.substring(0, 6);
        const year2 = talk2.path.substring(0, 6);
        if (year1 === year2) {
          return talk1.path.localeCompare(talk2.path);
        }
        return year2.localeCompare(year1);
      });
  }

  /**
   * Get all talks for given speaker, ordered descending by year, ascending by title.
   * @param {QueryIndexItem} speakerItem Speaker item
   * @returns {QueryIndexItem[]} Talk items
   */
  getTalksForSpeaker(speakerItem) {
    const speakerDocumentName = getDocumentName(speakerItem.path);
    return this.getAllTalks()
      .filter((item) => {
        if (item.speakers) {
          const speakers = item.getSpeakers();
          return speakers.includes(speakerItem.title)
              || speakers.includes(speakerDocumentName);
        }
        return false;
      });
  }
}

/**
 * Fetches rows from query-index.json.
 * @param {string} queryString Query string with paging parameters
 * @returns {Promise<{data: object[], total: number}>} Rows and total number of rows in the index
 */
async function fetchRows(queryString = '') {
  const resp = await fetch(`/query-index.json${queryString}`, getFetchCacheOptions());
  if (resp.ok) {
    const { data = [], total = data.length } = await resp.json();
    return { data, total };
  }
  return { data: [], total: 0 };
}

/**
 * Fetches all rows from query-index.json.
 * A single response contains 1,000 rows at most. If there are more, the remaining pages
 * are fetched in parallel.
 * @returns {Promise<object[]>} All rows
 */
async function fetchAllRows() {
  const { data, total } = await fetchRows();
  const pageSize = data.length;
  const remainingPages = [];
  if (pageSize > 0) {
    for (let offset = pageSize; offset < total; offset += pageSize) {
      remainingPages.push(fetchRows(`?offset=${offset}&limit=${pageSize}`));
    }
  }
  const pages = await Promise.all(remainingPages);
  return data.concat(...pages.map((page) => page.data));
}

/**
 * Get Query Index based on query-index.json.
 * The response is cached, multiple requests to this method return ths same instance.
 */
export async function getQueryIndex() {
  if (!queryIndexInstancePromise) {
    // eslint-disable-next-line no-async-promise-executor
    queryIndexInstancePromise = new Promise(async (resolve, reject) => {
      try {
        const data = await fetchAllRows();
        const items = data.map((item) => {
          const queryIndexItem = Object.assign(new QueryIndexItem(), item);
          // remove default-meta-image.png references
          if (queryIndexItem.image === defaultMetaImage) {
            queryIndexItem.image = undefined;
          }
          return queryIndexItem;
        });
        resolve(new QueryIndex(items));
      } catch (err) {
        reject(err);
      }
    });
  }
  return queryIndexInstancePromise;
}

/**
 * Clears internal cache of query index responses.
 */
export function clearQueryIndexCache() {
  queryIndexInstancePromise = undefined;
}
