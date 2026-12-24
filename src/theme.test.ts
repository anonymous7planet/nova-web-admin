/// <reference types="node" />
/**
 * 브랜드 색(`src/index.css`의 --color-primary) 검사
 *
 * 브랜드 색을 바꿀 때 버튼의 흰 글씨가 읽기 어려워지는 실수를 막는다.
 * 기준: WCAG AA 일반 글자 대비 4.5 : 1 이상
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// Vitest는 CSS를 비워서 불러오므로 파일을 직접 읽는다
const css = readFileSync(resolve(process.cwd(), 'src/index.css'), 'utf8');

/** 16진수 색의 상대 휘도(WCAG 정의) */
function luminance(hex: string): number {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** 흰색(#ffffff)과의 대비 */
function contrastWithWhite(hex: string): number {
  return 1.05 / (luminance(hex) + 0.05);
}

describe('브랜드 색', () => {
  const primary = /--color-primary:\s*(#[0-9a-fA-F]{6})\s*;/.exec(css)?.[1];

  it('--color-primary는 6자리 16진수 색이다', () => {
    expect(primary).toBeDefined();
  });

  it('흰 글씨와의 대비가 4.5 : 1 이상이다', () => {
    expect(contrastWithWhite(primary ?? '#ffffff')).toBeGreaterThanOrEqual(4.5);
  });

  it('대비 계산이 맞다 (검은색 21 : 1, 흰색 1 : 1)', () => {
    expect(contrastWithWhite('#000000')).toBeCloseTo(21, 0);
    expect(contrastWithWhite('#ffffff')).toBeCloseTo(1, 5);
  });
});
