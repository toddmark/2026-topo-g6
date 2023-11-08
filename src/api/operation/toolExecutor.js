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

function connect(samplingId, type, cb, mcb) {
  return new Promise((resolve, reject) => {
    url = server.getServer().monitor + "/ws/tool?samplingId=" + samplingId + "&type=" + type;
    sock = new SockJS(url, [], {
    });
    stomp = Stomp.over(sock);
    let headers = {
    };
    stomp.connect(headers);

    sock.onopen = ()=> {
      console.log('onopen');
      cb();
    }

    sock.onmessage = (message) => {
      console.log('onmessage');
      console.log(message);
      mcb(message);
    }

    sock.onclose = (e) => {
      console.log('onclose');
      console.log(e);
    };
  });
}

export default {
  connect,
  send,
};
