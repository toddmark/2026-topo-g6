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

  connect = ({ samplingId, type, onOpen = defaultFn, onClose = defaultFn, onMessage = defaultFn, onError = defaultFn, onEnd = defaultFn } = {}) => {
    return new Promise((resolve, reject) => {
      // this.url = `http://192.168.7.25:8082/ws/tool?samplingId=${samplingId}&type=${type}`
      this.url = server.getServer().monitor + "/ws/tool?samplingId=" + samplingId + "&type=" + type;
      this.sock = new SockJS(this.url, [], {});
      this.stomp = Stomp.over(this.sock);
      let sessionId = store.getters.token;
      const headers = {
        "Token":sessionId
      };

      this.stomp.connect(headers);

      this.sock.onopen = () => {
        console.log('onopen');
        onOpen();
      }

      this.sock.onmessage = (message) => {
        console.log('onmessage');
        console.log(message);
        if (message.type == "message") {
          let data = JSON.parse(message.data);
          if (data.progress == "end") {
            onEnd({ message, data });
          } else if (data.progress == "error") {
            onError({ message, data, content: data.content });
          } else {
            onMessage(data.content);
            console.log(data.content);
          }
        }
      }

      this.sock.onclose = (e) => {
        console.log('onclose');
        console.log(e);
        onClose(e);
      };
    });
  }

  disconnect = () => {
    if (this.stomp != null) {
      this.sock.close();
      this.stomp.disconnect();
      this.sock = null;
      this.stomp = null;
    }
  }
}
