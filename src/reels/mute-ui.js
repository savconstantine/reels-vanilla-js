export const muteBtn = document.getElementById('btn-mute');
export let userMuted = true;

export function setMuteUi(userMuted) {
  if (!muteBtn) return;
  muteBtn.classList.toggle('actions-btn--muted', userMuted);
}

export function applyMuteToVideos(videos, muted) {
  for (const v of videos) {
    v.muted = muted;
  }
}

export function onMuteBtnClick(callbackFunction) {
  if (!muteBtn) return;
  muteBtn.addEventListener('click', () => {
    userMuted = !userMuted;
    setMuteUi(userMuted);
    callbackFunction();
  });
}