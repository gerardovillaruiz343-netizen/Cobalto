importScripts('../motor-js.js');
instalarApiPractica(self);

self.onmessage = ev => {
  ejecutarJs(ev.data, msg => self.postMessage(msg));
};
