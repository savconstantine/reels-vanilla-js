export function pickActiveSlideIndex(slideList, intersectionRatios) {
  let bestEl = null;
  let bestRatio = 0;
  for (const slide of slideList) {
    const ratio = intersectionRatios.get(slide) ?? 0;
    if (ratio > bestRatio) {
      bestRatio = ratio;
      bestEl = slide;
    }
  }
  if (!bestEl || bestRatio < 0.2) return -1;
  const idx = Number(bestEl.dataset.index);
  return Number.isFinite(idx) ? idx : -1;
}
