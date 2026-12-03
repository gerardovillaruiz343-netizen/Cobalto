importScripts('../motor-js.js');

self.onmessage = ev => {
  ejecutarJs(ev.data, msg => self.postMessage(msg));
};
