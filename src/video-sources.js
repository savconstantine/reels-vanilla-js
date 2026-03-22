const modules = import.meta.glob('/src/assets/video-sources/*.{mp4,MP4}', {
  eager: true,
  query: '?url',
  import: 'default',
});

export function loadSortedVideoUrls() {
  return Object.entries(modules)
    .map(([path, url]) => ({ path, url }))
    .sort((a, b) => a.path.localeCompare(b.path, undefined, { numeric: true }));
}
