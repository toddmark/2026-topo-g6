import SockJS from "sockjs-client";
import Stomp from "stompjs";
import store from "@/store/index";
import server from '@/api/server.js';

var sock = null;
var stomp = null;
var url = '';
let cache = {sessionId: "", status: -1, clients: new Map()};
let normalClose = false;

function subscribe(topics, identify, cb) {
  let client = {identify: identify, topics: topics, onmessage: cb, status: -1, last: ""};

  saveClient(identify, client);
  saveCache();
  if (cache.status < 0) {
    connect();
  } else if (cache.status > 0) {
    subscribeTopics(identify, topics);
    saveCache();
  } else {
  }
}

function saveClient(identify, client) {
  let tmp = JSON.parse(JSON.stringify(client));
  tmp.onmessage = client.onmessage;
  cache.clients.set(identify, tmp);
}

function sendAction(operation, topics) {
  try {
    let pkg = {operation: operation, reqId: new Date().format("yyyy-MM-dd HH:mm:ss"), topics: topics};
    let str = JSON.stringify(pkg);
    sock.send(str);
  } catch (ex) {
    console.log(ex);
  }
}

function connectWS() {
  cache.status = 0;
  return new Promise((resolve, reject) => {
    let sessionId = store.getters.token;
    url = server.getServer().ops + "/ws/notify" + '?Token=' + sessionId;
    cache.sessionId = sessionId;
    sock = new SockJS(url, [], {});
    stomp = Stomp.over(sock);
    // let headers = {
    //   "Token":sessionId
    // };
    stomp.connect();
    sock.onopen = function () {
      console.log('已连接');
      // saveCache();
      resolve("ws connect succeed");
    }

    sock.onmessage = (message) => {
      let now = new Date().format("yyyy-MM-dd hh:mm:ss");
      if (message && message.data) {
        console.log(message.data);
        let messages = JSON.parse(message.data);
        let msgMap = {};
        messages.forEach(msg => {
          let topic = msg.topic;
          msgMap[topic] = msg.msgList;
        });
        console.log(msgMap);
        cache.clients.forEach((client) => {
          let data = {};
          client.topics.forEach(clientTopic => {
            let msgs = msgMap[clientTopic]
            if (msgs != null) {
              data[clientTopic] = msgs;
            }
          });
          if (Object.keys(data).length > 0) {
            client.status++;
            client.last = now;
            client.onmessage(data);
          }
        });
      }
      saveCache();
    }

    sock.onclose = (e) => {
      cache.status = -1;
      console.log('已关闭');
      console.log(e);
      saveCache();
      if (normalClose) {
        normalClose = false;
      } else {
        reConnect();
      }
    };
  });
}

function reConnect() {
  setTimeout(() => {
    console.log("reconnect websocket");
    connect();
  }, 2000);
}

function connect() {
  connectWS().then(() => {
    cache.status = 1;
    cache.clients.forEach((item, key, mapObj) => {
      try {
        subscribeTopics(key, item.topics);
      } catch (ex) {
        console.log(ex);
      }
    });
    saveCache();
  });
}

function subscribeTopics(key, topics) {
  sendAction("SUBSCRIBE", topics);
  cache.clients.get(key).status = 0;
}

function unSubscribe(identify) {
  let client = cache.clients.get(identify);
  cache.clients.delete(identify);
  saveCache();
  if (client != null && client.topics != null) {
    unSubscribeTopics(client.topics);
  }
}

function close() {
  if (sock) {
    sock.close();
    cache = {sessionId: "", status: -1, clients: new Map()};
    sock = null;
    stomp = null;
    url = '';
    normalClose = true;
    console.info("关闭连接")
  }
}

function unSubscribeTopics(topics) {
  let deletes = [];
  if (topics)
    for (let topic of topics) {
      let last = true;
      for (let client of cache.clients) {
        if (client.topics == null) {
          client.topics = [];
        }
        if (has(topic, client.topics)) {
          last = false;
          break;
        }
      }
      if (last) {
        deletes.push(topic);
      }
    }
  if (deletes.length > 0) {
    sendAction("UNSUBSCRIBE", deletes);
  }
}

function has(topic, topics) {
  let result = false;
  for (let tp of topics) {
    if (tp == topic) {
      result = true;
      break;
    }
  }
  return result;
}

function sync(newTopics, identify, cb) {
  let client = cache.clients.get(identify);

  if (!client) return;

  if (newTopics.length > 0) {
    let newClient = {id: identify, topics: newTopics, onmessage: cb, status: client.status, last: client.last};
    saveClient(identify, newClient);
    subscribeTopics(identify, newTopics);
  } else {
    unSubscribe(client.id);
  }
  saveCache();

  let removedTopics = [];
  for (let oldTopic of client.topics) {
    let removed = true;
    for (let newTopic of newTopics) {
      if (newTopic == oldTopic) {
        removed = false;
        break;
      }
    }
    if (removed) {
      removedTopics.push(oldTopic);
    }
  }
  if (removedTopics.length > 0) {
    unSubscribeTopics(removedTopics);
  }
}

function saveCache() {
  let obj = Object.create(null);
  for (let [k, v] of cache.clients) {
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
  close
};
