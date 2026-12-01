import { calculateFine } from './fine-calculator';

describe('calculateFine', () => {
  it('returns zero for an on-time return', () => {
    expect(
      calculateFine(
        new Date('2026-12-10T10:00:00Z'),
        new Date('2026-12-10T08:00:00Z'),
        50,
      ),
    ).toBe(0);
  });

  it('charges for each late day', () => {
    expect(
      calculateFine(
        new Date('2026-12-10T10:00:00Z'),
        new Date('2026-12-13T10:00:00Z'),
        50,
      ),
    ).toBe(150);
  });
});
