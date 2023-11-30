import SockJS from "sockjs-client";
import Stomp from "stompjs";
import server from '@/api/server.js';

var sock = null;
var stomp = null;
var url = '';

function send(params) {
  try{
    let str = JSON.stringify(params);
    sock.send(str);
  }catch(ex){
    console.log(ex);
  }
}

function connect(samplingId, type, scb, fcb, mcb) {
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
      scb();
    }

    sock.onmessage = (message) => {
      console.log('onmessage');
      console.log(message);
      if(message.type == "message"){
        let data = JSON.parse(message.data);
        if(data.progress == "end"){
        }else if(data.progress == "error"){
        }else{
          mcb(data.content);
          console.log(data.content);
        }
      }
    }

    sock.onclose = (e) => {
      console.log('onclose');
      console.log(e);
      fcb(e);
    };
  });
}

function disconnect() {
  if(stomp != null){
    stomp.disconnect();
  }
}

export default {
  connect,
  send,
  disconnect,
};
