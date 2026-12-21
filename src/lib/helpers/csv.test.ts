import { buildCsv } from './csv';

describe('buildCsv', () => {
  it('quotes text and leaves numbers and empty values', () => {
    expect(
      buildCsv([
        ['Acme, Inc', 'The "best"', 'two\nlines'],
        [5000.5, null, undefined],
      ]),
    ).toBe('"Acme, Inc","The ""best""","two\nlines"\r\n5000.5,"",""');
  });

  it.each(['=1+1', '+1', '-1', '@SUM(A1)', '\t=1'])(
    'keeps %j from running as a formula',
    (text) => {
      expect(buildCsv([[text]])).toBe(`"'${text}"`);
    },
  );
});
