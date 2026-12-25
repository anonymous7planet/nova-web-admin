/** 파일(Blob) 내용을 글자로 읽는다 (jsdom Blob 에는 `text()` 가 없다) */
export function readText(blob: Blob): Promise<string> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.addEventListener('load', () => resolve(String(reader.result)));
    reader.readAsText(blob);
  });
}
