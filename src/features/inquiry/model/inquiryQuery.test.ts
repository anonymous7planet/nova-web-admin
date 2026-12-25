import { GUEST_INQUIRY_CATEGORIES } from './types';
import { INQUIRY_QUERY_DEFAULTS, sanitizeInquiryQuery, toRequestParams } from './inquiryQuery';

describe('문의 목록 조건', () => {
  it('올바른 값은 그대로 두고, 잘못된 값은 그 조건만 뺀다', () => {
    const valid = {
      status: 'RECEIVED',
      category: 'ERROR',
      from: '2026-12-01',
      to: '2026-12-31',
      page: 2,
    };
    expect(sanitizeInquiryQuery(valid)).toEqual(valid);
    expect(
      sanitizeInquiryQuery({
        status: 'DONE',
        category: 'error',
        from: '2026-02-30',
        to: 'x',
        page: 1,
      }),
    ).toEqual({ ...INQUIRY_QUERY_DEFAULTS, page: 1 });
  });

  it('비회원 문의는 종류가 다르다', () => {
    const categoryOf = (category: string) =>
      sanitizeInquiryQuery({ ...INQUIRY_QUERY_DEFAULTS, category }, GUEST_INQUIRY_CATEGORIES)
        .category;
    expect([categoryOf('SIGNUP'), categoryOf('ERROR')]).toEqual(['SIGNUP', '']);
  });

  it('빈 조건은 서버로 보내지 않는다', () => {
    expect(toRequestParams({ ...INQUIRY_QUERY_DEFAULTS, category: 'OTHER' })).toEqual({
      category: 'OTHER',
      page: 0,
    });
  });
});
