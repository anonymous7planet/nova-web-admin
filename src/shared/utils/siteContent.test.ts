import { fromInputDateTime, INPUT_DATE_TIME_REGEX, toInputDateTime } from './siteContent';

it('일시는 시간대를 바꾸지 않고 모양만 바꾼다', () => {
  expect(toInputDateTime('2026-12-24 10:00:00')).toBe('2026-12-24T10:00');
  expect(fromInputDateTime('2026-12-24T10:00')).toBe('2026-12-24 10:00:00');
});

it.each([
  ['2026-12-24T10:00', true],
  ['20262-12-24T10:00', false],
  ['2026-12-24', false],
])('%s 는 입력칸 일시 %s', (value, valid) => {
  expect(INPUT_DATE_TIME_REGEX.test(value)).toBe(valid);
});
