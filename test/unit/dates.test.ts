import { expect } from 'chai';
import { blackFriday, thanksgiving, isPolishHoliday } from '../../src/helpers/dates';

describe('helpers - dates', () => {
  it('computes Thanksgiving and Black Friday for 2026', () => {
    const thanksgivingDate = thanksgiving(2026);
    expect(thanksgivingDate.getFullYear()).to.equal(2026);
    expect(thanksgivingDate.getMonth()).to.equal(10); 
    expect(thanksgivingDate.getDate()).to.equal(26); 

    const blackFridayDate = blackFriday(2026);
    expect(blackFridayDate.getFullYear()).to.equal(2026);
    expect(blackFridayDate.getMonth()).to.equal(10);
    expect(blackFridayDate.getDate()).to.equal(27); 
  });

  it('calculate Polish holidays', () => {
    const date = new Date('2026-12-25');
    expect(isPolishHoliday(date)).to.equal(true);
    const regular = new Date(2026, 0, 2);
    expect(isPolishHoliday(regular)).to.equal(false);
  });
});
