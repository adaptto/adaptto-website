import { parseSheetDateValue } from '../utils/datetime.js';

const minutesPerDay = 24 * 60;

/**
 * Start and end time of a schedule sheet row.
 * @typedef {object} ScheduleTime
 * @property {number} startTime Float date value or undefined if start is not known
 * @property {number} endTime Float date value or undefined if end is not known
 */

/**
 * @param {string} value Value from sheet
 * @returns {boolean} true if the cell is empty
 */
function isEmpty(value) {
  return String(value ?? '').trim() === '';
}

/**
 * @param {string} value Value from sheet
 * @returns {number} Minutes, 0 if empty or not valid
 */
function parseMinutes(value) {
  return Number.parseInt(value, 10) || 0;
}

/**
 * Get start and end times for all rows of a schedule sheet. Missing times are calculated:
 * - Start = end of the previous row of the same day
 * - End = start + duration + FAQ
 * An invalid value is not replaced by a calculated one, to make sure the mistake gets noticed.
 * The live app (adaptto-live) contains the same logic, keep both in sync.
 * @param {object[]} rows Rows of the schedule sheet
 * @returns {ScheduleTime[]} Times for each row, in same order
 */
export default function calculateScheduleTimes(rows) {
  const previousEndPerDay = new Map();
  return rows.map((row) => {
    const day = Number.parseInt(row.Day, 10);
    if (!day) {
      return { startTime: undefined, endTime: undefined };
    }
    const startTime = isEmpty(row.Start)
      ? previousEndPerDay.get(day)
      : parseSheetDateValue(row.Start);
    let endTime;
    if (!isEmpty(row.End)) {
      endTime = parseSheetDateValue(row.End);
    } else if (startTime !== undefined) {
      const minutes = parseMinutes(row.Duration) + parseMinutes(row.FAQ);
      endTime = startTime + minutes / minutesPerDay;
    }
    previousEndPerDay.set(day, endTime);
    return { startTime, endTime };
  });
}
