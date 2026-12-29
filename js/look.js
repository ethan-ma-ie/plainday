// 在畫面出現之前就套好外觀,避免閃一下白色。
function applyLook() {
  let l = 'white'; try { l = JSON.parse(localStorage.getItem('plainday.look')) || 'white'; } catch {}
  const v = l === 'auto' ? (matchMedia('(prefers-color-scheme:dark)').matches ? 'gray' : 'white') : l;
  document.documentElement.dataset.look = v; document.querySelector('meta[name=theme-color]')?.setAttribute('content', { white: '#ffffff', gray: '#242424', black: '#000000' }[v]);
}
applyLook(); matchMedia('(prefers-color-scheme:dark)').addEventListener('change', applyLook);
