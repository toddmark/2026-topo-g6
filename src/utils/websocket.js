import SockJS from "sockjs-client";
import Stomp from "stompjs";
import utils from '@/utils/utils';
import store from "@/store/index";
import server from '@/api/server.js';

var sock = null;
var stomp = null;
var url = '';
let cache = {sessionId:"", status: -1, clients: new Map()};

function subscribe(app, topics, identify, handleFn) {
  let client = {id: identify, params: {app: app, topics: topics}, fn: handleFn, status: -1, last: ""};

  saveClient(identify, client);
  saveCache();
  if(cache.status < 0){
    connect();
  }else if(cache.status > 0){
    sendAddTopics(identify, app, topics);
    saveCache();
  }else{
  }
}

function saveClient(identify, client){
  let tmp = JSON.parse(JSON.stringify(client));
  tmp.fn = client.fn;
  cache.clients.set(identify, tmp);
}

function sendAction(action, app, topics){
  let params = {action: action, app: app, action: action, topics: topics};
  let str = JSON.stringify(params);
  sock.send(str);
}

function connectWS(){
  cache.status = 0;
  return new Promise((resolve, reject) =>{
    if (!url) {
      url = server.getServer.ops + "/ws/notify";
    }
    let sessionId = store.getters.currTenantId + "_" + utils.uuid(8) + "_" + store.getters.passportId;
    cache.sessionId = sessionId;
    sock = new SockJS(url, [], {
        sessionId: () => {
           return sessionId
        }
     });
    stomp = Stomp.over(sock);
    let headers = {
      "TenantId": store.getters.passportId,
      "user-id": store.getters.tenantId
    };
    stomp.connect(headers);
    sock.onopen = function () {
      console.log('已连接');
      saveCache();
      resolve("ws connect succeed");
    }

    sock.onmessage = function (msg) {
      console.log(msg);
      let now = new Date().Format("yyyy-MM-dd hh:mm:ss");
      if (msg.data && msg.data.length) {
        let data = JSON.parse(msg.data);
        cache.clients.forEach((item, key, mapObj) => {
          item.params.topics.forEach(topic => {
            data.forEach(clients => {
              if (clients.topics.includes(topic)) {
                item.status ++;
                item.last = now;
                item.fn(data);
              }
            });
          });
        });
      }
      saveCache();
    }

    sock.onclose = function (e) {
      cache.status = -1;
      console.log('已关闭');
      console.log(e);
      reConnect();
    };
  });
}

function reConnect(){
  setTimeout(() => {
    console.log("reconnect websocket");
    connect();
  }, 2000);
}

function connect() {
  connectWS().then(()=>{
    cache.status = 1;
    cache.clients.forEach((item, key, mapObj) => {
      try {
        sendAddTopics(key, item.params.app, item.params.topics);
      }catch (ex){
        console.log(ex);
      }
    });
    saveCache();
  });
}

function sendAddTopics(key, app, topics) {
  sendAction("addTopics", app, topics);
  cache.clients.get(key).status = 0;
}

function unSubscribe(identify) {
  let client = cache.clients.get(identify);
  cache.clients.delete(identify);
  saveCache();
  deleteTopics(client.params.app, client.params.topics);
}

function deleteTopics(app, topics){
  let deleteTopics = [];
  for(let topic of topics){
    let last = true;
    for(let client of cache.clients){
      if(has(app, topic, client.params)){
        last = false;
        break;
      }
    }
    if(last){
      deleteTopics.push(topic);
    }
  }
  if(deleteTopics.length > 0){
    sendAction("deleteTopics", app, deleteTopics);
  }
}

function has(app, topic, params){
  let result = false;
  if(params && app == params.app){
    for(let tp of params.topics){
      if(tp == topic){
        result = true;
        break;
      }
    }
  }
  return result;
}

function sync(app, newTopics, identify, handleFn) {
  let client = cache.clients.get(identify);
  if(newTopics.length > 0){
    let newClient = {id: identify, params: {app: app, topics: newTopics}, fn: handleFn, status: client.status, last: client.last};
    saveClient(identify, newClient);
    sendAddTopics(identify, app, newTopics);
  }else{
    unSubscribe(client.id);
  }
  saveCache();

  let removedTopics = [];
  for(let oldTopic of client.params.topics){
      let removed = true;
      for(let newTopic of newTopics){
          if(newTopic == oldTopic){
              removed = false;
              break;
          }
      }
      if(removed){
        removedTopics.push(oldTopic);
      }
  }
  if(removedTopics.length > 0){
    deleteTopics(app, removedTopics);
  }
}

function saveCache(){
  let obj= Object.create(null);
  for (let[k,v] of cache.clients) {
    obj[k] = v;
  }
  let info = {sessionId: cache.sessionId, status: cache.status, clients: obj};
  var infoStr = JSON.stringify(info);
  sessionStorage.setItem("hite_websocket_cache", infoStr);
}

export default {
  subscribe,
  unSubscribe,
  sync,
};
