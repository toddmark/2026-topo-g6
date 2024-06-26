import store from "@/store/index.js";
import { tryParse } from "@/utils/index";

function init() {
  let promises = [];
  let p1 = new Promise((resolve, reject) => {
    let xhr = new XMLHttpRequest();
    xhr.open('get', 'server.json', true);
    xhr.onload = function () {
      if (xhr.status == 200) {
        localStorage.setItem('hiteserver', xhr.responseText);
        resolve(xhr.responseText);
      } else {
        reject(null);
      }
    }
    xhr.onerror = function () {
      reject(null);
    }
    xhr.send(null);
  });

  let p2 = new Promise((resolve, reject) => {
    let xhr = new XMLHttpRequest();
    xhr.open('get', 'config.json', true);
    xhr.onload = function () {
      if (xhr.status == 200) {
        localStorage.setItem('hiteconfig', xhr.responseText);
        store.dispatch("app/setConfig", tryParse(xhr.responseText, null));
        resolve(xhr.responseText);
      } else {
        reject(null);
      }
    }
    xhr.onerror = function () {
      reject(null);
    }
    xhr.send(null);
  });
  promises.push(p1);
  promises.push(p2);
  return new Promise((resolve, reject) => {
    Promise.all(promises).then(() =>
      resolve(true)
    ).catch(err => {
      reject(err);
    });
  });
}

function getServer() {
  let text = localStorage.getItem('hiteserver');
  return JSON.parse(text);
}

function getConfig() {
  let text = localStorage.getItem('hiteconfig');
  if (!text) {
    return null;
  }
  return JSON.parse(text);
}

export default {
  init,
  getServer,
  getConfig,
}
