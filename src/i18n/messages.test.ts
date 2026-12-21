import en from '@/../messages/en.json';
import es from '@/../messages/es.json';

const getKeys = (messages: object, prefix = ''): string[] =>
  Object.entries(messages).flatMap(([key, value]) =>
    typeof value === 'object'
      ? getKeys(value, `${prefix}${key}.`)
      : `${prefix}${key}`,
  );

describe('messages', () => {
  it('has the same keys in every language', () => {
    expect(getKeys(es)).toEqual(getKeys(en));
  });
});
