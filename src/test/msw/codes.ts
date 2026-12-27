/**
 * 테스트용 서버 코드 (nova-api `library/nova-sample/.../constant/*Code.java` 값과 같게)
 *
 * `GET /api/system/v1/codes/enums/{이름}` 가짜 응답에 쓴다.
 */
import type { EnumCodeGroup } from '@/shared/api/enumCodes';

const group = (title: string, entries: [string, string][]): EnumCodeGroup => ({
  title,
  codes: entries.map(([code, desc]) => ({ name: code, code, desc })),
});

export const ENUM_CODES: Record<string, EnumCodeGroup> = {
  mbti: group('MBTI', [
    ...['ISTJ', 'ISFJ', 'INFJ', 'INTJ', 'ISTP', 'ISFP', 'INFP', 'INTP'].map(
      (c): [string, string] => [c, c],
    ),
    ...['ESTP', 'ESFP', 'ENFP', 'ENTP', 'ESTJ', 'ESFJ', 'ENFJ', 'ENTJ'].map(
      (c): [string, string] => [c, c],
    ),
    ['NONE', '모름'],
  ]),
  bloodType: group('혈액형', [
    ['A+', 'A형 Rh+'],
    ['A-', 'A형 Rh-'],
    ['B+', 'B형 Rh+'],
    ['B-', 'B형 Rh-'],
    ['O+', 'O형 Rh+'],
    ['O-', 'O형 Rh-'],
    ['AB+', 'AB형 Rh+'],
    ['AB-', 'AB형 Rh-'],
    ['UNK', '모름'],
  ]),
  educationLevel: group('교육수준', [
    ['ELEMENTARY', '초등학교 졸업'],
    ['MIDDLE', '중학교 졸업'],
    ['HIGH', '고등학교 졸업'],
    ['COLLEGE', '전문대 졸업'],
    ['UNIVERSITY', '대학교 졸업'],
    ['MASTER', '석사 졸업'],
    ['DOCTOR', '박사 졸업'],
    ['ETC', '기타'],
  ]),
  jobCategory: group('직업카테고리', [
    ['OFFICE', '일반 직장인'],
    ['PROFESSIONAL', '전문직'],
    ['PUBLIC', '공무원/공공기관'],
    ['BUSINESS', '사업가'],
    ['FREELANCER', '프리랜서'],
    ['STUDENT', '학생'],
    ['ETC', '기타'],
  ]),
  religion: group('종교', [
    ['NONE', '무교'],
    ['CHRISTIAN', '기독교'],
    ['BUDDHIST', '불교'],
    ['CATHOLIC', '천주교'],
    ['ETC', '기타'],
  ]),
  bodyType: group('체형', [
    ['SLIM', '마른'],
    ['SLENDER', '슬림'],
    ['NORMAL', '보통'],
    ['CHUBBY', '통통'],
    ['MUSCULAR', '근육'],
  ]),
  incomeRange: group('소득', [
    ['UNDER_30M', '3천만원 미만'],
    ['FROM_30M_TO_50M', '3천만~5천만원'],
    ['FROM_50M_TO_70M', '5천만~7천만원'],
    ['FROM_70M_TO_100M', '7천만~1억원'],
    ['OVER_100M', '1억원 이상'],
    ['PRIVATE', '비공개'],
  ]),
  maritalStatus: group('결혼 여부', [
    ['SINGLE', '미혼'],
    ['DIVORCED', '돌싱'],
  ]),
  marriagePlan: group('결혼 계획', [
    ['WITHIN_1Y', '1년 이내'],
    ['WITHIN_2Y', '1~2년'],
    ['WITHIN_3Y', '2~3년'],
    ['UNDECIDED', '미정'],
  ]),
  siblingOrder: group('형제 순서', [
    ['ONLY', '외동'],
    ['FIRST', '첫째'],
    ['SECOND', '둘째'],
    ['THIRD_OR_LATER', '셋째 이상'],
    ['YOUNGEST', '막내'],
  ]),
  hobby: group('관심사', [
    ['EXERCISE', '운동'],
    ['TRAVEL', '여행'],
    ['READING', '독서'],
    ['MOVIE', '영화'],
    ['MUSIC', '음악'],
    ['COOKING', '요리'],
    ['CAFE', '카페'],
    ['GAME', '게임'],
    ['PHOTO', '사진'],
    ['HIKING', '등산'],
    ['ART', '전시·미술'],
    ['PET', '반려동물'],
    ['DRIVE', '드라이브'],
    ['WINE', '와인'],
    ['VOLUNTEER', '봉사'],
  ]),
};

/**
 * 테스트용 DB 공통 코드 그룹 (`GET /api/system/v1/codes/groups/{그룹}`)
 * 이름은 언어별로 둔다 (서버 `CommonCodeEntity.getLocaleName` 흉내). 영어 이름이 없으면 null.
 */
interface SampleCode {
  codeId: string;
  names: Partial<Record<'ko' | 'en' | 'ja' | 'zh', string>>;
  children?: SampleCode[];
}

export const GROUP_CODES: Record<string, SampleCode[]> = {
  REGION: [
    {
      codeId: 'SEOUL',
      names: { ko: '서울', en: 'Seoul', ja: 'ソウル', zh: '首尔' },
      children: [
        { codeId: 'SEOUL_GN', names: { ko: '강남구', en: 'Gangnam-gu' } },
        { codeId: 'SEOUL_MP', names: { ko: '마포구' } },
      ],
    },
    { codeId: 'BUSAN', names: { ko: '부산', en: 'Busan' } },
  ],
};

/** 요청 언어로 바꾼 그룹 코드 (서버와 같이: ja·zh 는 없으면 한국어, en 은 없으면 null) */
export function localizeGroupCodes(codes: SampleCode[], lang: string): unknown[] {
  return codes.map((code) => ({
    codeId: code.codeId,
    codeName:
      lang === 'en' ? (code.names.en ?? null) : (code.names[lang as 'ja' | 'zh'] ?? code.names.ko),
    children: localizeGroupCodes(code.children ?? [], lang),
  }));
}

/** 영어로 바꾼 서버 코드 (테스트용: 결혼 여부만) */
export const ENUM_CODES_EN: Record<string, EnumCodeGroup> = {
  maritalStatus: group('Marital status', [
    ['SINGLE', 'Single'],
    ['DIVORCED', 'Divorced'],
  ]),
};
