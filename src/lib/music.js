// Background music: only the owner's own uploaded file. It starts when the envelope opens and loops when it ends. No file means silence.

export function createMusicPlayer(musicConfig) {
  if (musicConfig.mode === 'custom' && musicConfig.url) return createFilePlayer(musicConfig.url);
  return createSilentPlayer();
}

function createSilentPlayer() {
  return { start() {}, stop() {}, isPlaying: () => false, isAvailable: false };
}

function createFilePlayer(fileUrl) {
  const audio = new Audio(fileUrl);
  audio.loop = true;
  audio.preload = 'none';
  let playing = false;
  return {
    async start() {
      try {
        await audio.play();
        playing = true;
      } catch (error) {
        playing = false;
      }
    },
    stop() {
      audio.pause();
      playing = false;
    },
    isPlaying: () => playing,
    isAvailable: true,
  };
}
