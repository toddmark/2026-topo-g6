import SockJS from "sockjs-client";
import Stomp from "stompjs";
import server from '@/api/server.js';

var sock = null;
var stomp = null;
var url = '';

function send(str) {
  try{
    sock.send(str);
  }catch(ex){
    console.log(ex);
  }
}

function connect(samplingId, type) {
  debugger;
  return new Promise((resolve, reject) => {
    if (!url) {
      url = server.getServer().monitor + "/tool/" + samplingId + "/" + type;
    }
    sock = new SockJS(url, [], {
    });
    stomp = Stomp.over(sock);
    let headers = {
    };
    stomp.connect(headers);
    sock.onopen = function () {
      console.log('已连接');
      resolve("ws connect succeed");
    }

    sock.onmessage = (message) => {
      console.log(message);
      debugger;
    }

    sock.onclose = (e) => {
      console.log('已关闭');
      console.log(e);
    };
  });
}

export default {
  connect,
  send,
};
