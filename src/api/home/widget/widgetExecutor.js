import SockJS from "sockjs-client";
import Stomp from "stompjs";
import server from '@/api/server.js';
import store from "@/store/index";

const defaultFn = () => { };

export default class WidgetExecutor {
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

  connect = ({ resourceId, onOpen = defaultFn, onClose = defaultFn, onMessage = defaultFn, onError = defaultFn, onEnd = defaultFn } = {}) => {
    return new Promise((resolve, reject) => {
      let sessionId = store.getters.token;
      this.url = server.getServer().monitor + "/ws/widget/data?resourceId=" + resourceId + '&Token=' + sessionId;
      this.sock = new SockJS(this.url, [], {});
      this.stomp = Stomp.over(this.sock);
      // const headers = {
      //   "Token":sessionId
      // };

      this.stomp.connect();

      this.sock.onopen = () => {
        console.log('onopen');
        onOpen();
      }

      this.sock.onmessage = (message) => {
        console.log('widgetExecutor onmessage message:', message);
        if (message.type == "message") {
          let data = JSON.parse(message.data);
          if (data.progress == "end") {
            onEnd({ message, data });
          } else if (data.progress == "error") {
            onError({ message, data, content: data.content });
          } else {
            onMessage(data.content);
          }
        }
      }

      this.sock.onclose = (e) => {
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
