/**
 * 파일 유틸
 */

/**
 * Blob(파일 데이터)을 파일로 내려받는다. 엑셀 다운로드 API 응답 등에 쓴다.
 *
 * @example
 * const blob = await http.download('/api/system/v1/report');
 * downloadBlob(blob, 'report.xlsx');
 */
export function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

/**
 * 표를 CSV 글자로 바꾼다. 쉼표·따옴표·줄바꿈이 든 칸은 따옴표로 감싼다.
 * 엑셀에서 한글이 깨지지 않게 맨 앞에 UTF-8 표시(BOM)를 붙인다.
 *
 * ⚠️ 사용자가 입력한 글자는 넣지 않는다. `=` 로 시작하면 엑셀이 수식으로 실행한다.
 *
 * @example toCsv([['날짜', '가입자 수'], ['2026-12-25', 7]])
 */
export function toCsv(rows: readonly (readonly (string | number)[])[]): string {
  return `\uFEFF${rows.map((row) => row.map(toCsvCell).join(',')).join('\r\n')}\r\n`;
}

function toCsvCell(value: string | number): string {
  const text = String(value);
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

/** 표를 CSV 파일로 저장한다. 형식은 {@link toCsv} */
export function downloadCsv(rows: Parameters<typeof toCsv>[0], fileName: string): void {
  downloadBlob(new Blob([toCsv(rows)], { type: 'text/csv;charset=utf-8' }), fileName);
}

/**
 * 확장자를 소문자로 가져온다. 없으면 빈 문자열.
 *
 * @example getFileExtension('photo.JPG') // 'jpg'
 */
export function getFileExtension(fileName: string): string {
  const index = fileName.lastIndexOf('.');
  return index > 0 ? fileName.slice(index + 1).toLowerCase() : '';
}

/**
 * 허용한 확장자인지 확인한다.
 *
 * @example isAllowedExtension('a.png', ['jpg', 'png']) // true
 */
export function isAllowedExtension(fileName: string, allowed: readonly string[]): boolean {
  return allowed.map((e) => e.toLowerCase()).includes(getFileExtension(fileName));
}

/**
 * Content-Disposition 응답 헤더에서 파일 이름을 꺼낸다 (한글 파일명 `filename*=UTF-8''` 지원).
 *
 * @example getFileNameFromDisposition("attachment; filename*=UTF-8''%EB%B3%B4%EA%B3%A0%EC%84%9C.xlsx") // '보고서.xlsx'
 */
export function getFileNameFromDisposition(header: string | null | undefined): string | null {
  if (!header) return null;
  const encoded = /filename\*=(?:UTF-8'')?([^;]+)/i.exec(header)?.[1];
  if (encoded) return decodeURIComponent(encoded.trim().replace(/^"|"$/g, ''));
  const plain = /filename="?([^";]+)"?/i.exec(header)?.[1];
  return plain ? plain.trim() : null;
}
