function fileStemFromPath(path) {
  const base = path.split('/').pop() || '';
  return base.replace(/\.[^.]+$/i, '');
}

export function syncReelUrlParam(videoUrls, index) {
  if (!videoUrls.length || index < 0 || index >= videoUrls.length) return;

  let v = fileStemFromPath(videoUrls[index].path);
  if (v === '') v = String(index);

  const url = new URL(window.location.href);
  url.searchParams.set('v', v);

  const next = `${url.pathname}${url.search}${url.hash}`;
  const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  if (next !== current) {
    history.replaceState(null, '', next);
  }
}

export function resolveStartIndexFromLocation(videoUrls) {
  if (!videoUrls.length) return 0;

  const params = new URLSearchParams(window.location.search);
  const raw = params.get('v');
  if (raw == null) return 0;

  const trimmed = raw.trim();
  if (trimmed === '') return 0;

  if (/^\d+$/.test(trimmed)) {
    const n = Number(trimmed);
    if (Number.isInteger(n) && n >= 0 && n < videoUrls.length) return n;
    return 0;
  }

  const key = trimmed.toLowerCase();
  const keyNoExt = key.replace(/\.(mp4)$/i, '');

  const idx = videoUrls.findIndex((item) => {
    const stem = fileStemFromPath(item.path).toLowerCase();
    return stem === keyNoExt || stem === key;
  });

  return idx >= 0 ? idx : 0;
}
