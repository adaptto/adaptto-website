/* eslint-disable no-unused-expressions */
/* global describe it */

import { expect } from '@esm-bundle/chai';
import calculateScheduleTimes from '../../../scripts/services/ScheduleTimes.js';
import { convertSheetDateValue } from '../../../scripts/utils/datetime.js';
import { toPlannedScheduleRows } from '../test-utils.js';

function toText(value) {
  return value && convertSheetDateValue(value).toISOString().substring(0, 16).replace('T', ' ');
}

/** Get times as text, to be able to compare them. */
function getTimes(rows) {
  return calculateScheduleTimes(rows)
    .map(({ startTime, endTime }) => [toText(startTime), toText(endTime)]);
}

describe('services/ScheduleTimes', () => {
  [2020, 2021, 2026].forEach((year) => {
    it(`calculates the same times as the original sheet of ${year}`, async () => {
      const resp = await fetch(`/test/test-data/schedule-data-${year}.json`);
      const { data } = await resp.json();
      const plannedRows = toPlannedScheduleRows(data);

      expect(plannedRows.filter((row) => row.Start).length, 'rows with start').to.be.below(10);
      expect(getTimes(plannedRows)).to.eql(data.map((row) => [
        toText(Number.parseFloat(row.Start)), toText(Number.parseFloat(row.End))]));
    });
  });

  it('uses given times unchanged', () => {
    expect(calculateScheduleTimes([
      {
        Day: '1', Start: '44102.5', End: '44102.75', Duration: '30',
      },
      {
        Day: '1', Start: '44102.25', End: '44102.5', Duration: '30',
      },
    ])).to.eql([
      { startTime: 44102.5, endTime: 44102.75 },
      { startTime: 44102.25, endTime: 44102.5 },
    ]);
  });

  it('calculates times from the start of the day row', () => {
    expect(getTimes([
      {
        Day: '1', Start: '2027-09-27 09:00', End: '', Duration: '', FAQ: '', Type: 'day',
      },
      {
        Day: '1', Start: '', End: '', Duration: '20', FAQ: '5', Type: 'talk',
      },
      { Day: '1', Duration: '15', Type: 'break' },
    ])).to.eql([
      ['2027-09-27 09:00', '2027-09-27 09:00'],
      ['2027-09-27 09:00', '2027-09-27 09:25'],
      ['2027-09-27 09:25', '2027-09-27 09:40'],
    ]);
  });

  it('continues after a gap and with a given end', () => {
    expect(getTimes([
      { Day: '1', Start: '2027-09-27 09:00', Duration: '30' },
      { Day: '1', Start: '2027-09-27 13:30', Duration: '30' },
      { Day: '1', End: '2027-09-27 15:00', Duration: '30' },
      { Day: '1', Duration: '30' },
    ])).to.eql([
      ['2027-09-27 09:00', '2027-09-27 09:30'],
      ['2027-09-27 13:30', '2027-09-27 14:00'],
      ['2027-09-27 14:00', '2027-09-27 15:00'],
      ['2027-09-27 15:00', '2027-09-27 15:30'],
    ]);
  });

  it('does not continue on the next day', () => {
    expect(getTimes([
      { Day: '1', Start: '2027-09-27 09:00', Duration: '30' },
      { Day: '2', Duration: '30' },
    ])).to.eql([
      ['2027-09-27 09:00', '2027-09-27 09:30'],
      [undefined, undefined],
    ]);
  });

  it('ignores rows without day', () => {
    expect(getTimes([
      { Day: '1', Start: '2027-09-27 09:00', Duration: '30' },
      {
        Day: '', Start: '', End: '', Duration: '',
      },
      { Day: '1', Duration: '30' },
    ])).to.eql([
      ['2027-09-27 09:00', '2027-09-27 09:30'],
      [undefined, undefined],
      ['2027-09-27 09:30', '2027-09-27 10:00'],
    ]);
  });

  it('does not hide an invalid start', () => {
    expect(getTimes([
      { Day: '1', Start: '2027-09-27 09:00', Duration: '30' },
      { Day: '1', Start: '27.09.2027 13:30', Duration: '30' },
      { Day: '1', Duration: '30' },
      { Day: '1', Start: '2027-09-27 15:00', Duration: '30' },
    ])).to.eql([
      ['2027-09-27 09:00', '2027-09-27 09:30'],
      [undefined, undefined],
      [undefined, undefined],
      ['2027-09-27 15:00', '2027-09-27 15:30'],
    ]);
  });
});
