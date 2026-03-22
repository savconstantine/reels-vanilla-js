import { loadSortedVideoUrls } from '../video-sources.js';
import { buildReelShells } from './build-slides.js';
import { pickActiveSlideIndex } from './pick-slide.js';
import { muteBtn, setMuteUi, onMuteBtnClick, userMuted, applyMuteToVideos } from './mute-ui.js';
import { onShareBtnClick } from './share-ui.js';
import { syncReelVideoMounts, syncPlayOverlayForSection } from './virtual-videos.js';
import {
  resolveStartIndexFromLocation,
  syncReelUrlParam,
} from './resolve-start-index.js';

function bindActiveSeek(section, signal) {
  const video = section.querySelector('video');
  const playbackInput = section.querySelector('.reel__playback-input');

  if (!video || !playbackInput) return;

  const syncFromVideo = () => {
    if (playbackInput.dataset.scrubbing === '1') return;
    const d = video.duration;

    if (!Number.isFinite(d) || d <= 0) return;

    playbackInput.max = String(d);
    playbackInput.value = String(video.currentTime);
  };

  video.addEventListener('timeupdate', syncFromVideo, { signal });
  video.addEventListener('loadedmetadata', syncFromVideo, { signal });
  video.addEventListener('durationchange', syncFromVideo, { signal });

  syncFromVideo();
}

function setupSeekInputs(slides) {
  for (const section of slides) {
    const playbackInput = section.querySelector('.reel__playback-input');
    if (!playbackInput) continue;

    playbackInput.addEventListener('pointerdown', (e) => {
      playbackInput.dataset.scrubbing = '1';
      playbackInput.setPointerCapture(e.pointerId);
    });

    playbackInput.addEventListener('pointerup', (e) => {
      delete playbackInput.dataset.scrubbing;
      try {
        playbackInput.releasePointerCapture(e.pointerId);
      } catch (err) {
        console.error(err);
      }
    });

    playbackInput.addEventListener('pointercancel', () => {
      delete playbackInput.dataset.scrubbing;
    });

    playbackInput.addEventListener('lostpointercapture', () => {
      delete playbackInput.dataset.scrubbing;
    });

    playbackInput.addEventListener('input', () => {
      const video = section.querySelector('video');
      if (!video) return;
      const t = Number(playbackInput.value);
      if (!Number.isFinite(t)) return;
      const d = Number(playbackInput.max);
      if (Number.isFinite(d) && d > 0) {
        video.currentTime = Math.min(Math.max(0, t), d);
      } else if (Number.isFinite(video.duration) && video.duration > 0) {
        playbackInput.max = String(video.duration);
        video.currentTime = Math.min(Math.max(0, t), video.duration);
      }
    });
  }
}

export function initReels({ viewport, track }) {
  const videoUrls = loadSortedVideoUrls();
  const actionsRoot = muteBtn.closest('.actions');
  let slides = [];
  let activeIndex = -1;

  let activeSeekAbort = null;

  const intersectionRatios = new WeakMap();

  function getMountedVideos() {
    return track.querySelectorAll('.reel__video');
  }

  function mountWindowAround(centerIndex) {
    if (slides.length === 0) return;
    syncReelVideoMounts({
      slides,
      videoUrls,
      userMuted,
      centerIndex,
    });
  }

  function placeActionsInActiveFrame(index) {
    if (!actionsRoot || index < 0 || index >= slides.length) return;
    const frame = slides[index].querySelector('.reel__frame');
    frame?.appendChild(actionsRoot);
  }

  function setActiveSlide(index) {
    if (index === activeIndex || index < 0 || index >= slides.length) return;
    activeIndex = index;

    if (activeSeekAbort) {
      activeSeekAbort.abort();
      activeSeekAbort = null;
    }

    slides.forEach((el, i) => {
      el.classList.toggle('is-active', i === index);
      const v = el.querySelector('video');
      if (!v) return;
      if (i === index) {
        v.play().catch(() => {});
      } else {
        v.pause();
      }
    });

    slides.forEach((el) => syncPlayOverlayForSection(el));

    const activeSection = slides[index];
    if (activeSection) {
      activeSeekAbort = new AbortController();
      bindActiveSeek(activeSection, activeSeekAbort.signal);
    }

    placeActionsInActiveFrame(index);
    syncReelUrlParam(videoUrls, index);
  }

  function setupObserver() {
    if (!slides.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          intersectionRatios.set(e.target, e.intersectionRatio);
        }
        const idx = pickActiveSlideIndex(slides, intersectionRatios);
        if (idx >= 0) {
          mountWindowAround(idx);
          setActiveSlide(idx);
        }
      },
      {
        root: viewport,
        threshold: [0, 0.15, 0.35, 0.55, 0.75, 0.95, 1],
      }
    );

    slides.forEach((el) => observer.observe(el));
  }

  function onVisibilityChange() {
    if (document.hidden) {
      getMountedVideos().forEach((v) => v.pause());
    } else if (activeIndex >= 0) {
      slides[activeIndex]?.querySelector('video')?.play().catch(() => {});
    }
  }

  slides = buildReelShells({ track, videoUrls });
  const startIndex =
    slides.length > 0 ? resolveStartIndexFromLocation(videoUrls) : 0;

  if (slides.length > 0) {
    mountWindowAround(startIndex);
    setupSeekInputs(slides);
    placeActionsInActiveFrame(startIndex);
  }
  setMuteUi(userMuted);
  setupObserver();

  onMuteBtnClick(() => {
    applyMuteToVideos([...getMountedVideos()], userMuted);
    const current = slides[activeIndex]?.querySelector('video');
    if (current && userMuted === false) {
      current.play().catch(() => { });
    }
  });
  onShareBtnClick();

  document.addEventListener('visibilitychange', onVisibilityChange);

  requestAnimationFrame(() => {
    const target = slides[startIndex] ?? slides[0];
    if (target) {
      target.scrollIntoView({ block: 'start', behavior: 'auto' });
      mountWindowAround(startIndex);
      const idx = Number(target.dataset.index);
      if (Number.isFinite(idx)) setActiveSlide(idx);
    }
    viewport.focus({ preventScroll: true });
  });
}
