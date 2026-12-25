/** 고객센터 문의 기능의 공개 API. 다른 곳에서는 이 파일로만 가져다 쓴다. */
export { AnswerForm } from './components/AnswerForm';
export { InquiryDetailCards } from './components/InquiryDetailCards';
export { InquiryFilterForm } from './components/InquiryFilterForm';
export { InquiryStatusBadges } from './components/InquiryStatusBadges';
export { InquiryTable } from './components/InquiryTable';
export { useInquiries, useInquiry } from './hooks/useInquiries';
export { INQUIRY_QUERY_DEFAULTS, sanitizeInquiryQuery } from './model/inquiryQuery';
