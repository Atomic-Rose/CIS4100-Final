const cues = {
  correct: [523, 659],
  incorrect: [392, 330],
  complete: [440, 554, 659],
};

export function createQuizAudio() {
  let context;
  let output;
  let enabled = false;

  async function prepare() {
    if (!enabled) return;
    try {
      const Audio = globalThis.AudioContext ?? globalThis.webkitAudioContext;
      if (!Audio) return;
      if (!context) {
        context = new Audio();
        output = context.createGain();
        output.gain.value = 0.1;
        output.connect(context.destination);
      }
      if (context.state === 'suspended') await context.resume();
    } catch {
      // Sound is optional, including when autoplay is blocked.
    }
  }

  function setEnabled(value) {
    enabled = value;
    if (output) output.gain.value = enabled ? 0.1 : 0;
  }

  async function play(cue) {
    if (!enabled) return;
    await prepare();
    if (!enabled || context?.state !== 'running') return;
    try {
      const start = context.currentTime;
      cues[cue].forEach((frequency, index) => {
        const time = start + index * 0.085;
        const tone = context.createOscillator();
        const envelope = context.createGain();
        tone.type = 'sine';
        tone.frequency.value = frequency;
        envelope.gain.setValueAtTime(0, time);
        envelope.gain.linearRampToValueAtTime(0.52, time + 0.014);
        envelope.gain.exponentialRampToValueAtTime(0.001, time + 0.12);
        tone.connect(envelope);
        envelope.connect(output);
        tone.onended = () => { tone.disconnect(); envelope.disconnect(); };
        tone.start(time);
        tone.stop(time + 0.12);
      });
    } catch {
      // An unavailable audio device must not interrupt a quiz.
    }
  }

  return { setEnabled, prepare, play };
}
