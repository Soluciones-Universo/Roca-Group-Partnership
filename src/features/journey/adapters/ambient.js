export async function toggleAmbient(ctx) {
  if (!ctx) {
    ctx = new AudioContext();
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 6, ctx.sampleRate);
    let last = 0;
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++)
      data[i] = last = (last + 0.013 * (Math.random() - 0.5)) / 1.015;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    src.connect(ctx.destination);
    src.start();
    for (const f of [110, 164.81, 220.25, 329.4]) {
      const o = ctx.createOscillator(),
        g = ctx.createGain();
      o.frequency.value = f;
      g.gain.value = 0.012;
      o.connect(g).connect(ctx.destination);
      o.start();
    }
  } else if (ctx.state === "running") await ctx.suspend();
  else await ctx.resume();

  return ctx;
}
