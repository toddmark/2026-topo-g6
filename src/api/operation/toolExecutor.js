import SockJS from "sockjs-client";
import Stomp from "stompjs";
import server from '@/api/server.js';
import store from "@/store/index";

const defaultFn = () => { };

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

  connect = ({ samplingId, type, onOpen = defaultFn, onClose = defaultFn, onMessage = defaultFn, onError = defaultFn, onEnd = defaultFn, onFinally = defaultFn } = {}) => {
    return new Promise((resolve, reject) => {
      let sessionId = store.getters.token;
      this.url = server.getServer().monitor + "/ws/tool?samplingId=" + samplingId + "&type=" + type + '&Token=' + sessionId;
      this.sock = new SockJS(this.url, [], {});
      this.stomp = Stomp.over(this.sock);
      // const headers = {
      //   "Token":sessionId
      // };

      this.stomp.connect();

      this.sock.onopen = () => {
        console.log('onopen');
        onOpen();
        onFinally();
      }

      this.sock.onmessage = (message) => {
        console.log('onmessage');
        console.log(message);
        if (message.type == "message") {
          let data = JSON.parse(message.data);
          if (data.progress == "end") {
            onEnd({ message, data });
            onFinally();
          } else if (data.progress == "error") {
            onError({ message, data, content: data.content });
            onFinally();
          } else {
            onMessage(data.content);
            onFinally();
            console.log(data.content);
          }
        }
      }

      this.sock.onclose = (e) => {
        console.log('onclose');
        console.log(e);

        if (this.stomp) {
          this.stomp.disconnect();
          this.stomp = null;
        }

        onClose(e);
        onFinally();
      };
    });
  }

  disconnect = () => {
    if (this.sock) {
      this.sock.close();
      this.sock = null;
    }
  }
}
