import SockJS from "sockjs-client";
import Stomp from "stompjs";
import apiServer from "@/api/server.js";
import store from "@/store/index";
import { getObject } from "@/utils/index";

const defaultFn = () => {};

export default class SocketToolExecutor {
  sock = null;
  stomp = null;
  url = "";

  constructor() {}

  send = (params = {}) => {
    const { data = "test" } = params;

    try {
      this.sock.send(data);
    } catch (err) {
      console.error(err);
    }
  };

  connect = (params = {}) => {
    const sessionId = store.getters.token;
    const {
      url = `/ws/notify?Token=${sessionId}`,
      server = apiServer.getServer().ops,
      sockJsParams = {},
      onOpen = defaultFn,
      onMessage = defaultFn,
      onClose = defaultFn,
    } = params;

    const { _reserved = [], options: sockOptions = {} } =
      getObject(sockJsParams);

    this.url = `${server}/${url}`;
    this.sock = new SockJS(this.url, _reserved, sockOptions);
    this.stomp = Stomp.over(this.sock);
    this.stomp.connect();

    this.sock.onopen = () => {
      onOpen();
    };

    this.sock.onmessage = (message) => {
      if (message.type == "message") {
        const data = JSON.parse(message.data);
        onMessage({ message, data });
      }
    };

    this.sock.onclose = (e) => {
      console.log("onclose", e);

      if (this.stomp) {
        this.stomp.disconnect();
        this.stomp = null;
      }

      onClose(e);
    };
  };

  disconnect = () => {
    if (this.sock) {
      this.sock.close();
      this.sock = null;
    }
  };
}
