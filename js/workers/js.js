importScripts('../motor-js.js', '../lenguajes-rt.js');
instalarApiPractica(self);

self.onmessage = ev => {
  ejecutarJs(ev.data, msg => self.postMessage(msg));
};
