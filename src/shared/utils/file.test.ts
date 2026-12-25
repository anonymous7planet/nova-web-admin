import { getFileExtension, getFileNameFromDisposition, isAllowedExtension, toCsv } from './file';

describe('file 유틸', () => {
  it('getFileExtension', () => {
    expect(getFileExtension('photo.JPG')).toBe('jpg');
    expect(getFileExtension('archive.tar.gz')).toBe('gz');
    expect(getFileExtension('README')).toBe('');
    expect(getFileExtension('.env')).toBe('');
  });

  it('isAllowedExtension', () => {
    expect(isAllowedExtension('a.PNG', ['jpg', 'png'])).toBe(true);
    expect(isAllowedExtension('a.exe', ['jpg', 'png'])).toBe(false);
  });

  it('getFileNameFromDisposition: 한글 파일명(UTF-8) 지원', () => {
    expect(
      getFileNameFromDisposition("attachment; filename*=UTF-8''%EB%B3%B4%EA%B3%A0%EC%84%9C.xlsx"),
    ).toBe('보고서.xlsx');
    expect(getFileNameFromDisposition('attachment; filename="report.csv"')).toBe('report.csv');
    expect(getFileNameFromDisposition(null)).toBeNull();
  });
});

describe('toCsv', () => {
  it('BOM 을 붙이고, 쉼표·따옴표·줄바꿈이 든 칸은 따옴표로 감싼다', () => {
    expect(
      toCsv([
        ['날짜', '수'],
        ['a,b', 1],
        ['"c"\nd', 0],
      ]),
    ).toBe('\uFEFF날짜,수\r\n"a,b",1\r\n"""c""\nd",0\r\n');
  });
});
