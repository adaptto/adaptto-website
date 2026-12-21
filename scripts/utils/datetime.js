const locale = 'en-GB';
const timeOptions = { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' };
const dateFullOptions = { dateStyle: 'full' };
const datePatternWithoutComma = /^(\w+) (\d+ \w+ \d+)$/;
const sheetNumberPattern = /^\d+(\.\d+)?$/;
const sheetTextPattern = /^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2})(:00)?$/;

/**
 * Format date in full format.
 * Example: Monday, 27 September 2021
 * @param {Date} date Date value
 * @returns {string} Formatted date
 */
export function formatDateFull(date) {
  const formattedDate = date.toLocaleDateString(locale, dateFullOptions);
  // insert comma after day name if not already present
  const match = datePatternWithoutComma.exec(formattedDate);
  if (match) {
    return `${match[1]}, ${match[2]}`;
  }
  return formattedDate;
}

/**
 * Format time.
 * Example: 10:30.
 * @param {Date} date Date/time value
 * @returns {string} Formatted time
 */
export function formatTime(date) {
  return date.toLocaleTimeString(locale, timeOptions);
}

/**
 * Converts a number counting days since 1/1/1900 as used in Excel/Google Sheets to a date value.
 * @param {float} value Float date value from Excel/Google Sheets
 * @returns {Date} Date value
 */
export function convertSheetDateValue(value) {
  const date = new Date(0);
  date.setUTCMilliseconds(Math.round((value - 25569) * 86400 * 1000));
  return date;
}

/**
 * Parses a date/time value from a sheet.
 * Supports numbers counting days since 1/1/1900 as used in Excel/Google Sheets, and
 * text with format "YYYY-MM-DD HH:MM".
 * @param {string} value Value from sheet
 * @returns {number} Float date value as used in Excel/Google Sheets or undefined if not valid
 */
export function parseSheetDateValue(value) {
  const text = String(value ?? '').trim();
  if (sheetNumberPattern.test(text)) {
    return Number.parseFloat(text) || undefined;
  }
  const match = sheetTextPattern.exec(text);
  if (match) {
    const isoDate = `${match[1]}T${match[2]}:00.000Z`;
    const date = new Date(isoDate);
    // skip dates that do not exist, e.g. February 30
    if (!Number.isNaN(date.getTime()) && date.toISOString() === isoDate) {
      return date.getTime() / (86400 * 1000) + 25569;
    }
  }
  return undefined;
}
