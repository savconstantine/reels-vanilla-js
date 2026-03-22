export const REEL_MOUNT_BUFFER = 2;

export function syncPlayOverlayForSection(section) {
  const video = section.querySelector('video');
  const overlay = section.querySelector('.reel__play-overlay');
  if (!overlay) return;
  const show = section.classList.contains('is-active') && video !== null && video.paused;
  overlay.classList.toggle('reel__play-overlay--visible', show);
}

function bindPlayOverlay(section, video) {
  const onPlayPause = () => syncPlayOverlayForSection(section);
  video.addEventListener('play', onPlayPause);
  video.addEventListener('pause', onPlayPause);
  requestAnimationFrame(onPlayPause);
}

export function syncReelVideoMounts({ slides, videoUrls, userMuted, centerIndex }) {
  const n = slides.length;
  if (n === 0) return;

  const c = Math.max(0, Math.min(centerIndex, n - 1));
  const lo = Math.max(0, c - REEL_MOUNT_BUFFER);
  const hi = Math.min(n - 1, c + REEL_MOUNT_BUFFER);

  for (let i = 0; i < n; i++) {
    const section = slides[i];
    const wrap = section.querySelector('.reel__video-wrap');
    if (!wrap) continue;

    const shouldMount = i >= lo && i <= hi;
    let video = wrap.querySelector('video');

    if (shouldMount) {
      if (!video) {
        video = document.createElement('video');
        video.className = 'reel__video';
        video.playsInline = true;
        video.setAttribute('playsinline', '');
        video.setAttribute('webkit-playsinline', '');
        video.loop = true;
        video.preload = 'metadata';
        video.muted = userMuted;
        video.src = videoUrls[i].url;
        video.addEventListener('click', () => {
          if (video.paused) {
            video.play().catch((err) => console.error(err));
          } else {
            video.pause();
          }
        });
        bindPlayOverlay(section, video);
        wrap.appendChild(video);
      } else {
        video.muted = userMuted;
      }
    } else if (video) {
      video.pause();
      video.removeAttribute('src');
      video.load();
      video.remove();
      syncPlayOverlayForSection(section);
    }
  }
}
