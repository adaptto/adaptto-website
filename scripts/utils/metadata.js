// match e.g. with " - adaptTo() 2023"
// but also with ", adaptTo() 2023" which seems to be generated sometimes due to a bug
const titleSuffixPattern = /^(.+)(\s-|,)\s+adaptTo\(\)\s+\d+\s*$/;

/**
 * Splits a comma-separated value to array (trimming the values).
 * Also accepts a real array (typed query index), which is returned with trimmed values.
 * @param {string|string[]} value Comma-separated value or array
 * @returns {string[]} Value array
 */
export function parseCSVArray(value) {
  if (Array.isArray(value)) {
    return value
      .map((item) => String(item).trim())
      .filter((item) => item !== '');
  }
  if (value) {
    return String(value).split(',')
      .map((item) => item.trim())
      .filter((item) => item !== '');
  }
  return [];
}

/**
 * Parses a JSON array string to array.
 * Also accepts a real array (typed query index).
 * Falls back to parseCSVArray if string is not valid JSON.
 * @param {string|string[]} value JSON array as string, or array
 * @returns {string[]} Value array
 */
export function parseJsonArray(value) {
  if (Array.isArray(value)) {
    return parseCSVArray(value);
  }
  if (value) {
    try {
      return JSON.parse(value);
    } catch (e) {
      // fallback
      return parseCSVArray(value);
    }
  }
  return [];
}

/**
 * Removes " - adaptTo() XXXX" suffix from title, if present.
 * @param {string} title Title
 * @returns {string} title Title without suffix
 */
export function removeTitleSuffix(title) {
  if (title) {
    const matchSuffixPattern = titleSuffixPattern.exec(title);
    if (matchSuffixPattern) {
      return matchSuffixPattern[1].trim();
    }
  }
  return title;
}
