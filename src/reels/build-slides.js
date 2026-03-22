export function buildReelShells({ track, videoUrls }) {
  const slides = [];

  if (videoUrls.length === 0) {
    track.innerHTML =
      '<p>No videos</p>';
    return slides;
  }

  const frag = document.createDocumentFragment();

  videoUrls.forEach((_, index) => {
    const section = document.createElement('section');
    section.className = 'reel';
    section.dataset.index = String(index);

    section.innerHTML = `
      <div class="reel__frame">
        <div class="reel__video-wrap"></div>
        <div class="reel__play-overlay" >
          <div class="reel__play-icon">
            <span class="reel__play-disc"></span>
            <iconify-icon
              class="reel__play-glyph"
              icon="mdi:play"
              width="48"
              height="48"
              noobserver
              aria-hidden="true"
            ></iconify-icon>
          </div>
        </div>
        <div class="reel__seek">
          <input
            type="range"
            class="reel__playback-input"
            min="0"
            max="0"
            value="0"
            step="any"
          />
        </div>
      </div>
    `;

    frag.appendChild(section);
    slides.push(section);
  });

  track.appendChild(frag);
  return slides;
}
