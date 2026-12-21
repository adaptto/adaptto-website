/* eslint-disable no-unused-expressions */
/* global describe it */

import { expect } from '@esm-bundle/chai';
import {
  convertSheetDateValue, formatDateFull, formatTime, parseSheetDateValue,
} from '../../../scripts/utils/datetime.js';

describe('utils/datetime', () => {
  it('formatDateFull', () => {
    expect(formatDateFull(new Date(Date.UTC(2021, 5, 15, 12, 10)))).to.eq('Tuesday, 15 June 2021');
  });

  it('formatTime', () => {
    expect(formatTime(new Date(Date.UTC(2021, 5, 15, 12, 10)))).to.eq('12:10');
  });

  it('convertSheetDateValue', () => {
    expect(convertSheetDateValue(44102.416666666664).toISOString()).to.eq('2020-09-28T10:00:00.000Z');
    expect(convertSheetDateValue(44466.46527777778).toISOString()).to.eq('2021-09-27T11:10:00.000Z');
  });

  it('parseSheetDateValue - number', () => {
    expect(parseSheetDateValue('44102.416666666664')).to.eq(44102.416666666664);
    expect(parseSheetDateValue(' 44102 ')).to.eq(44102);
    expect(parseSheetDateValue(44102.5)).to.eq(44102.5);
  });

  it('parseSheetDateValue - text', () => {
    const toIsoString = (value) => convertSheetDateValue(parseSheetDateValue(value)).toISOString();
    expect(toIsoString('2027-09-27 09:05')).to.eq('2027-09-27T09:05:00.000Z');
    expect(toIsoString(' 2027-09-27 23:59 ')).to.eq('2027-09-27T23:59:00.000Z');
    expect(toIsoString('2027-09-27T09:05:00')).to.eq('2027-09-27T09:05:00.000Z');
  });

  it('parseSheetDateValue - invalid', () => {
    [undefined, null, '', ' ', '0', 'abc', '09:05', '2027-09-27', '27.09.2027 09:05', '27/09/27 09:05',
      '2027-02-30 09:05', '2027-13-01 09:05', '2027-09-27 25:00', '2027-09-27 9:05',
    ].forEach((value) => expect(parseSheetDateValue(value), `value '${value}'`).to.be.undefined);
  });
});
