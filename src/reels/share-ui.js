
const SHARE_COPIED_MSG = 'Link copied to clipboard';
const TOAST_VISIBLE_MS = 2200;
let shareToastHideTimer;

const shareBtn = document.getElementById('btn-share');
const shareStatus = document.getElementById('share-status');

function showShareCopied() {
  if (!shareStatus) return;
  shareStatus.textContent = SHARE_COPIED_MSG;

  requestAnimationFrame(() => {
    shareStatus.classList.add('share-status--visible');
  });

  clearTimeout(shareToastHideTimer);
  shareToastHideTimer = window.setTimeout(() => {
    shareStatus.classList.remove('share-status--visible');
    window.setTimeout(() => {
      shareStatus.textContent = '';
    }, 200);
  }, TOAST_VISIBLE_MS);
}

async function copyCurrentUrl() {
  const url = window.location.href;
  try {
    await navigator.clipboard.writeText(url);
    return true;
  } catch {
    const textarea = document.createElement('textarea');
    textarea.value = url;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    try {
      return document.execCommand('copy');
    } finally {
      textarea.remove();
    }
  }
}

export function onShareBtnClick() {
  if (!shareBtn) return;
  shareBtn.addEventListener('click', () => {
    (async () => {
      const ok = await copyCurrentUrl();
      if (ok) showShareCopied();
    })();
  });
}