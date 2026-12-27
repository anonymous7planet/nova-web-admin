/** 테스트용 회원 데이터 (nova-api `AdminMemberDto` 응답 모양) */
import type { NovaPagingResponse } from '@/shared/api/types';

/** 목록 한 줄 */
export function memberSummary(overrides: Record<string, unknown> = {}) {
  return {
    userUuid: 'uuid-1',
    nickname: '별빛여행자',
    name: '홍*동',
    status: 'NORMAL',
    serviceMode: 'DATE',
    gender: 'M',
    birthDate: '1990-01-01',
    joinedAt: '2026-12-24T09:00:00',
    lastLoginAt: '2026-12-24T10:00:00',
    reportCount: 2,
    approval: 'APPROVED',
    ...overrides,
  };
}

/** 상세 */
export function memberDetail(overrides: Record<string, unknown> = {}) {
  return {
    summary: memberSummary(),
    suspendedReason: null,
    suspendedAt: null,
    suspendedUntil: null,
    withdrawnAt: null,
    purgedAt: null,
    rejectedReason: null,
    rejectedAt: null,
    info: {
      account: {
        userUuid: 'uuid-1',
        email: 'us**@example.com',
        name: '홍*동',
        phoneNumber: '010****5678',
        city: '서울',
        district: '강남구',
        loginProvider: 'KAKAO',
        agreements: { isMarketingAgreed: 'N' },
      },
      nickname: '별빛여행자',
      birthDate: '1990-01-01',
      gender: 'M',
      height: 175.5,
      mbti: 'INTJ',
      bloodType: 'A+',
      educationLevel: 'UNIVERSITY',
      elementarySchool: null,
      middleSchool: null,
      highSchool: null,
      university: '한국대학교',
      major: '컴퓨터공학',
      jobCategory: 'OFFICE',
      jobDetail: null,
      religion: 'NONE',
      isSmoker: 'Y',
      smokingAmount: 10,
      smokeType: '전자담배',
      isDrinker: 'N',
      drinkingAmount: null,
      drinkingType: null,
      bodyType: 'NORMAL',
      incomeRange: 'PRIVATE',
      maritalStatus: 'SINGLE',
      hasChildren: 'N',
      marriagePlan: 'UNDECIDED',
      siblingOrder: 'FIRST',
      hobbies: ['TRAVEL', 'MOVIE'],
      introductions: [{ title: '안녕하세요', content: '여행을 좋아합니다.\n잘 부탁드립니다.' }],
    },
    images: [
      {
        imageId: 1,
        sortOrder: 1,
        isMain: 'Y',
        isIdPhoto: 'N',
        url: '/api/auth/v1/members/uuid-1/profile-images/a.jpg',
      },
    ],
    ...overrides,
  };
}

/** 목록 한 페이지 */
export function pageOf<T>(content: T[], page = 0, totalElements = content.length, size = 20) {
  const totalPages = Math.ceil(totalElements / size);
  return {
    content,
    page,
    size,
    numberOfElements: content.length,
    totalElements,
    totalPages,
    first: page === 0,
    last: page + 1 >= totalPages,
    hasNext: page + 1 < totalPages,
    hasPrevious: page > 0,
  } satisfies NovaPagingResponse<T>;
}
