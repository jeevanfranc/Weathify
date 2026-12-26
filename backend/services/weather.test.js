const { getSeason } = require('./weatherService');

test('getSeason should return the correct season based on month', () => {
  // Northern Hemisphere
  expect(getSeason(new Date('2024-03-15'), 'northern')).toBe('spring'); // March
  expect(getSeason(new Date('2024-06-15'), 'northern')).toBe('summer'); // June
  expect(getSeason(new Date('2024-09-15'), 'northern')).toBe('autumn'); // September
  expect(getSeason(new Date('2024-12-15'), 'northern')).toBe('winter'); // December

    // Southern Hemisphere
    expect(getSeason(new Date('2024-03-15'), 'southern')).toBe('autumn'); // March
    expect(getSeason(new Date('2024-06-15'), 'southern')).toBe('winter'); // June
    expect(getSeason(new Date('2024-09-15'), 'southern')).toBe('spring'); // September
    expect(getSeason(new Date('2024-12-15'), 'southern')).toBe('summer'); // December
});
