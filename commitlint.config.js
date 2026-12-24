/**
 * 커밋 메시지 검사 규칙 (commitlint)
 *
 * 형식: `[Type] 한국어 요약`
 *   - Type: Feat | Fix | Refactor | Docs | Test | Chore
 *   - 예: `[Feat] 로그인 화면 추가`
 *
 * 본문(두 번째 줄 이후)은 자유 형식이며, `- 변경 내용` 불릿을 권장한다.
 * nova-api 저장소와 같은 형식이다.
 */
const TYPES = ['Feat', 'Fix', 'Refactor', 'Docs', 'Test', 'Chore'];

export default {
  parserPreset: {
    parserOpts: {
      // "[Feat] 요약" → type=Feat, subject=요약
      headerPattern: /^\[(\w+)\] (.+)$/,
      headerCorrespondence: ['type', 'subject'],
    },
  },
  rules: {
    'type-empty': [2, 'never'],
    'type-enum': [2, 'always', TYPES],
    'type-case': [0],
    'subject-empty': [2, 'never'],
    'subject-case': [0],
    'header-max-length': [2, 'always', 100],
    'body-leading-blank': [2, 'always'],
  },
};
