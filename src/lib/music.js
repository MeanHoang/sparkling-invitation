// Background music: the guest's own uploaded file, or a built-in melody synthesised with Web Audio (no audio file shipped).

export function createMusicPlayer(musicConfig) {
  if (musicConfig.mode === 'off') return createSilentPlayer();
  if (musicConfig.mode === 'custom' && musicConfig.url) return createFilePlayer(musicConfig.url);
  return createMelodyPlayer();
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

function createMelodyPlayer() {
  // [frequency in Hz, length in beats]; 0 Hz = rest. Happy Birthday in C major.
  const melody = [
    [261.63, 0.75], [261.63, 0.25], [293.66, 1], [261.63, 1], [349.23, 1], [329.63, 2],
    [261.63, 0.75], [261.63, 0.25], [293.66, 1], [261.63, 1], [392.0, 1], [349.23, 2],
    [261.63, 0.75], [261.63, 0.25], [523.25, 1], [440.0, 1], [349.23, 1], [329.63, 1], [293.66, 1],
    [466.16, 0.75], [466.16, 0.25], [440.0, 1], [349.23, 1], [392.0, 1], [349.23, 2], [0, 2],
  ];
  const beatSeconds = 0.42;
  let audioContext = null;
  let timer = 0;
  let noteIndex = 0;
  let playing = false;

  async function start() {
    if (playing) return;
    audioContext = audioContext || new (window.AudioContext || window.webkitAudioContext)();
    try {
      await audioContext.resume();
    } catch (error) {
      return;
    }
    if (audioContext.state !== 'running') return; // the browser blocked sound: report "not playing" instead of pretending
    playing = true;
    playNextNote();
  }

  function playNextNote() {
    if (!playing) return;
    const [frequency, beats] = melody[noteIndex];
    if (frequency) playTone(frequency, beats * beatSeconds);
    noteIndex = (noteIndex + 1) % melody.length;
    timer = setTimeout(playNextNote, beats * beatSeconds * 1000);
  }

  function playTone(frequency, seconds) {
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const now = audioContext.currentTime;
    oscillator.type = 'triangle';
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.18, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.15, seconds * 0.95));
    oscillator.connect(gain).connect(audioContext.destination);
    oscillator.start(now);
    oscillator.stop(now + seconds);
  }

  function stop() {
    playing = false;
    clearTimeout(timer);
  }

  return { start, stop, isPlaying: () => playing, isAvailable: true };
}
