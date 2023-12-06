import SockJS from "sockjs-client";
import Stomp from "stompjs";
import server from '@/api/server.js';

export default class ToolExecutor {
  sock = null;
  stomp = null;
  url = '';

  constructor() { }

  send = (params) => {
    try {
      let str = JSON.stringify(params);
      this.sock.send(str);
    } catch (ex) {
      console.log(ex);
    }
  };

  connect = (samplingId, type, scb, fcb, mcb) => {
    return new Promise((resolve, reject) => {
      this.url = server.getServer().monitor + "/ws/tool?samplingId=" + samplingId + "&type=" + type;
      this.sock = new SockJS(this.url, [], {});
      this.stomp = Stomp.over(this.sock);
      const headers = {};

      this.stomp.connect(headers);

      this.sock.onopen = () => {
        console.log('onopen');
        scb();
      }

      this.sock.onmessage = (message) => {
        console.log('onmessage');
        console.log(message);
        if (message.type == "message") {
          let data = JSON.parse(message.data);
          if (data.progress == "end") {
          } else if (data.progress == "error") {
          } else {
            mcb(data.content);
            console.log(data.content);
          }
        }
      }

      this.sock.onclose = (e) => {
        console.log('onclose');
        console.log(e);
        fcb(e);
      };
    });
  }

  disconnect = () => {
    if (this.stomp != null) {
      this.stomp.disconnect();
    }
  }
}
