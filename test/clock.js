// A clock that only moves when the test says so. Loaded before the games, so every timer goes through it.
{
  let now = 1e6,
    n = 1;
  const jobs = new Map(),
    add = (f, ms, every) => (
      jobs.set(n, { f, at: now + Math.max(1, ms || 0), every: every && Math.max(1, ms || 0) }),
      n++
    ),
    drop = (id) => void jobs.delete(id),
    real = MessageChannel;
  window.setTimeout = (f, ms, ...a) => add(() => f(...a), ms);
  window.setInterval = (f, ms, ...a) => add(() => f(...a), ms, true);
  window.clearTimeout = window.clearInterval = window.cancelAnimationFrame = drop;
  window.requestAnimationFrame = (f) => add(() => f(now), 16);
  performance.now = () => now;
  const start = 1.8e12;
  Date.now = () => start + now;
  // Decoding a picture takes real time, more of it on a busy computer. The clock stands still until it's done.
  const pictures = new Set(),
    decode = HTMLImageElement.prototype.decode;
  HTMLImageElement.prototype.decode = function () {
    const p = decode.call(this),
      over = () => pictures.delete(p);
    pictures.add(p);
    p.then(over, over);
    return p;
  };
  // Runs `ms` of game time, or until `done` says so. Promises get their turn after every timer.
  window.advance = async (ms, done) => {
    const end = now + ms;
    for (let k = 0; !done?.(); k++) {
      let id = 0,
        at = Infinity;
      for (const [i, j] of jobs) if (j.at < at) ((at = j.at), (id = i));
      if (at > end) break;
      const j = jobs.get(id);
      now = at;
      if (j.every) j.at = now + j.every;
      else jobs.delete(id);
      j.f();
      await null;
      while (pictures.size) await Promise.allSettled(pictures);
      // Now and then real time passes too.
      if (k % 200 === 0)
        await new Promise((ok) => ((c) => ((c.port1.onmessage = () => ok()), c.port2.postMessage(0)))(new real()));
    }
    if (!done?.()) now = end;
  };
}
