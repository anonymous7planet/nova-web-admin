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
