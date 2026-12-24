// 첫 화면 깜빡임 방지: 앱(JS 묶음)이 뜨기 전에 저장된 테마를 먼저 적용한다.
// 키·형식은 src/shared/theme/themeStore.ts 와 같아야 한다 (zustand persist: { state: { mode } })
(function () {
  try {
    var saved = JSON.parse(localStorage.getItem('nova:settings.theme') || 'null');
    var mode = saved && saved.state && saved.state.mode;
    var dark =
      mode === 'dark' ||
      (mode !== 'light' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    if (dark) document.documentElement.classList.add('dark');
    document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
  } catch {
    // 저장소를 못 읽으면 밝은 테마로 둔다
  }
})();
