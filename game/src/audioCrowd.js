// Procedural crowd roar, whistle and kick thump. No audio files.
export function createCrowdAudio() {
  let context = null;
  function ensure() {
    if (!context) context = new (window.AudioContext || window.webkitAudioContext)();
    return context;
  }
  function noiseBurst(seconds, gainValue, frequency) {
    try {
      const ctx = ensure();
      const buffer = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
      const source = ctx.createBufferSource(); source.buffer = buffer;
      const filter = ctx.createBiquadFilter(); filter.type = "bandpass"; filter.frequency.value = frequency;
      const gain = ctx.createGain(); gain.gain.value = gainValue;
      source.connect(filter).connect(gain).connect(ctx.destination); source.start();
    } catch (error) { /* Audio is optional polish. */ }
  }
  return {
    kick() { noiseBurst(0.12, 0.16, 180); },
    roar() { noiseBurst(1.8, 0.30, 900); },
    whistle() { noiseBurst(0.45, 0.10, 2400); },
  };
}
