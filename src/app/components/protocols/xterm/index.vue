<template>
  <div class="xterm-tool" ref="refXterm">
    <p>
      <hite-button plain @click="closeSSHInfo">清除</hite-button>
      <hite-button plain @click="exportSSHInfo">导出</hite-button>
      <hite-button plain :loading="reconnecting" @click="reconnect()"
        >重连</hite-button
      >
      <hite-button v-if="!isFullScreen" plain style="float: right;" @click.stop="fullScreen">全屏</hite-button>
      <h2 v-if="isFullScreen" class="ip-tip-title">当前登录的地址是 {{ config.params.ipAddress }}</h2>
    </p>
    <div class="window" id="windowCmd">
      <div class="xterm-cmd">
        <div id="terminal" class="terminal"></div>
      </div>
    </div>
  </div>
</template>
<script>
import { Terminal } from "@xterm/xterm";
import { FitAddon } from "@xterm/addon-fit";
import "xterm/css/xterm.css";
import ToolExecutor from "@/api/operation/toolExecutor.js";
import { timeoutPromise } from "@/utils/index";

export default {
  name: "Xterm",
  data() {
    return {
      term: null,
      client: null,
      sshText: null,
      reconnecting: false,
      fitAddon: null,
      isFullScreen: false,
    };
  },
  props: {
    config: {
      type: Object,
    },
  },
  mounted() {
    this.openTerminal();
    this.addFullscreenChangeListener();
  },
  beforeDestroy() {
    this.closeAll();
    this.removeFullscreenChangeListener();
  },
  methods: {
    // 添加全屏变化监听
    addFullscreenChangeListener() {
      const handleFullscreenChange = () => {
        const eleDiv = document.getElementById("terminal");
        if (document.fullscreenElement) {
          // 进入全屏
          this.isFullScreen = true;
          if (eleDiv) {
            eleDiv.style.height = "92vh";
          }
          setTimeout(() => {
            this.term.focus();
            if (this.term.element) {
              // this.term.element.parentElement.scrollTop += 100;
              this.term.scrollToBottom();
              console.log('term.scrollToBottom()',this.term);
            }
          }, 1000);
        } else {
          // 退出全屏
          this.isFullScreen = false;
          if (eleDiv) {
            eleDiv.style.height = "550px";
          }
        }

        // 调用fit方法适配大小
        setTimeout(() => {
          if (this.fitAddon) {
            this.fitAddon.fit();
          }
        }, 200);
      };

      this.handleFullscreenChange = handleFullscreenChange;
      document.addEventListener("fullscreenchange", handleFullscreenChange);
    },

    // 移除全屏变化监听
    removeFullscreenChangeListener() {
      if (this.handleFullscreenChange) {
        document.removeEventListener("fullscreenchange", this.handleFullscreenChange);
      }
    },

    // 初始化
    openTerminal() {
      this.clientClose();
      this.client = new ToolExecutor();

      // 创建fit插件实例
      this.fitAddon = new FitAddon();

      this.term = new Terminal({
        cursorBlink: true, // 光标闪烁
        cursorStyle: "underline", // 光标样式  null | 'block' | 'underline' | 'bar'
        scrollback: 5000, //回滚
        tabStopWidth: 8, //制表宽度
        screenKeys: true,
        fontSize: 16,
        theme: {
          // foreground: 'yellow', //字体
          foreground: "#FFFFFF", //字体
          background: "#060101", //背景色
        },
      });

      // 加载fit插件
      this.term.loadAddon(this.fitAddon);

      this.term.onData((command) => {
        //键盘输入时的回调函数
        this.client.send({
          operate: "command",
          command,
        });
      });
      this.term.open(document.getElementById("terminal"));

      this.term.focus();
      const eleDiv = document.getElementById("terminal");
      eleDiv.scrollTo(0, 99999999);

      // 在页面上显示连接中...
      this.term.write("Connecting...");

      // 执行连接操作
      const { samplingId } = this.config.params;
      const { type } = this.config.tool;
      this.client.connect({
        samplingId,
        type,
        onOpen: this.connected,
        onClose: this.disconnected,
        onError: this.onError,
        onMessage: this.onMsg,
      });

      // 初始适应容器大小
      this.$nextTick(() => {
        if (this.fitAddon) {
          this.fitAddon.fit();
        }
      });
    },
    connected() {
      const { ipAddress, userName, password, port } = this.config.params;

      this.client.send({
        operate: "connect",
        ipAddress,
        userName,
        password,
        port,
      });
    },
    disconnected() {
      //连接关闭回调
      this.term?.write("\rconnection closed");
      console.log("\rconnection closed");
    },
    onMsg(data) {
      //收到数据时回调
      this.term?.write(data);
      console.log("onMsg", data);
    },
    onError({ content: data }) {
      this.term?.write("\r\nError: " + data);
      console.log("onError", data);
    },
    termDispose() {
      this.term?.dispose();
      this.term = null;
    },
    // 关闭socket
    clientClose() {
      if (this.client) {
        try {
          this.client.disconnect();
          this.client = null;
        } catch (err) {
          console.log(err);
        }
      }
    },
    // 清屏
    closeSSHInfo() {
      if (this.term) {
        this.term.clear();
      }
    },
    // 导出
    exportSSHInfo() {
      if (this.term) {
        this.term.selectAll();
        let txt = this.term.getSelection();
        let timestamp = Date.parse(new Date());
        this.downloadTXT(timestamp, txt);
      }
    },
    // 导出txt方法
    downloadTXT(filename, text) {
      var element = document.createElement("a");
      element.setAttribute(
        "href",
        "data:text/plain;charset=utf-8," + encodeURIComponent(text)
      );
      element.setAttribute("download", filename);
      element.style.display = "none";
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
    },
    closeAll() {
      this.clientClose();
      this.termDispose();
    },
    async reconnect() {
      this.closeAll();
      this.reconnecting = true;
      await timeoutPromise({ timeout: 2000 });
      this.reconnecting = false;
      this.openTerminal();
    },
    fullScreen(){
      this.$refs.refXterm.requestFullscreen();
    }
  },
};
</script>
<style lang="scss" scoped>
.window {
  margin-top: 15px;
  border: 4px #ccc outset;
  width: 100%;
  height: 100%;
  background-color: #000;
  position: relative;
  top: 0px;
  left: 0px;
  overflow: hidden;
}

.title {
  background-color: #f5f6fb;
  padding: 9px;
  color: #fff;
  margin: 0;
  text-align: left;
}

.xterm-cmd {
  width: 100%;
  position: relative;
  top: 0px;
  left: 0px;
  padding: 10px;
}

::v-deep {
  .xterm .xterm-viewport {
    overflow: auto;
  }
}

.terminal {
  width: 100%;
  height: 100%;
  // padding: 20px 10px;
  overflow: hidden; /* 改为hidden，避免出现双重滚动条 */
  /* background: #002833; */
}
.ip-tip-title {
  text-align: center;
  color: var(--basic-bg-color);
  position: absolute;
  right: 50px;
  top: -7px;
}
</style>
