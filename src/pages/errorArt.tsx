/** 오류 화면의 그림: 길 잃은 별 친구와 행성, 반짝이는 별. 장식이라 화면 읽기에서는 숨긴다 */

/** 별 위치 (화면 크기의 %), 지름(px), 반짝임 시작(초) */
const STARS = [
  [6, 12, 3, 0],
  [14, 68, 2, 1.2],
  [22, 30, 2, 0.6],
  [28, 86, 3, 1.8],
  [37, 8, 2, 0.9],
  [61, 14, 3, 1.5],
  [68, 82, 2, 0.3],
  [77, 38, 2, 2.1],
  [86, 10, 3, 0.8],
  [91, 60, 2, 1.7],
  [82, 90, 3, 0.4],
  [9, 44, 2, 2.4],
] as const;

export function StarField() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      {STARS.map(([left, top, size, delay]) => (
        <span
          key={`${left}-${top}`}
          className="absolute rounded-full bg-white motion-safe:animate-pulse"
          style={{
            left: `${left}%`,
            top: `${top}%`,
            width: size,
            height: size,
            animationDelay: `${delay}s`,
          }}
        />
      ))}
    </div>
  );
}

export function LostStar() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 320 220"
      className="w-full max-w-xs motion-safe:animate-float md:max-w-sm"
    >
      {/* 고리 행성 */}
      <g transform="translate(64 62)">
        <ellipse
          rx="52"
          ry="14"
          fill="none"
          stroke="#8f7ee8"
          strokeWidth="6"
          transform="rotate(-18)"
        />
        <circle r="28" fill="#f2a7c3" />
        <circle cx="-9" cy="-7" r="6" fill="#e58bad" />
        <circle cx="10" cy="9" r="4" fill="#e58bad" />
        <path
          d="M-50 16C-30 22 30 4 50-16"
          fill="none"
          stroke="#c3b6ff"
          strokeWidth="6"
          strokeLinecap="round"
        />
      </g>
      {/* 작은 행성과 초승달 */}
      <circle cx="274" cy="170" r="20" fill="#7fd6d0" />
      <circle cx="268" cy="164" r="5" fill="#63bdb7" />
      <path d="M262 24a24 24 0 1 0 22 36 20 20 0 0 1-22-36Z" fill="#ffe9a8" />
      {/* 길 잃은 별 */}
      <g transform="translate(166 122)">
        <path
          d="M0-70 19-25 68-21 31 12 42 60 0 34-42 60-31 12-68-21-19-25Z"
          fill="#ffd66b"
          stroke="#ffd66b"
          strokeWidth="16"
          strokeLinejoin="round"
        />
        <circle cx="-18" cy="-2" r="6" fill="#2a2358" />
        <circle cx="18" cy="-2" r="6" fill="#2a2358" />
        <circle cx="-16" cy="-4" r="2" fill="#fff" />
        <circle cx="20" cy="-4" r="2" fill="#fff" />
        <circle cx="-31" cy="12" r="7" fill="#ff9d8a" opacity="0.7" />
        <circle cx="31" cy="12" r="7" fill="#ff9d8a" opacity="0.7" />
        <ellipse cx="0" cy="16" rx="6" ry="8" fill="#2a2358" />
      </g>
      <text x="224" y="86" fontSize="34" fontWeight="700" fill="#c3b6ff">
        ?
      </text>
    </svg>
  );
}
