importScripts('../motor-js.js', '../lenguajes-rt.js', '../luau-rt.js', '../clike-rt.js', '../firebase-sim.js');
instalarApiPractica(self);

self.onmessage = ev => {
  ejecutarJs(ev.data, msg => self.postMessage(msg));
};
