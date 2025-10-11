<template>
  <!-- iframe 容器组件，用于加载外部页面 -->
  <!-- 支持全屏显示，允许使用麦克风、摄像头等设备 -->
  <iframe
    :src="url"
    key="url"
    frameborder="0"
    :id="computedId"
    v-show="fullscreenLoading"
    width="100%"
    height="100%"
    marginwidth="0"
    marginheight="0"
    vspace="0"
    hspace="0"
    allowtransparency="true"
    scrolling="auto"
    allow="microphone; camera; midi; encrypted-media;"
    allowfullscreen="true"
  >
  </iframe>
</template>

<script>
import { debouncedRouteChange } from "./utils/index";
import Queue from "./utils/queue";

const queue = new Queue();

export default {
  name: "frame-panel",
  // 接收外部传入的URL参数
  props: ["url"],
  data() {
    return {
      fullscreenLoading: false, // 控制iframe加载状态
    };
  },
  computed: {
    // 计算属性：生成唯一的iframe ID
    computedId() {
      return `iframe_${this.$route.name}`;
    },
    // 计算属性：获取菜单分类，处理开发模式下的权限控制
    categories() {
      const data = JSON.parse(localStorage.getItem("menu")) || [];
      let user = this.$store.getters.userInfo || {};
      let res = [];

      // 过滤开发模式下的菜单项
      for (let i = 0; i < data.length; i++) {
        const devMode = sessionStorage.getItem("devMode");
        // 非开发用户且非开发管理员时，过滤掉开发菜单
        if (
          data[i].name == "dev" &&
          user.name != "dev" &&
          devMode != "devManager"
        ) {
          continue;
        } else {
          res.push(data[i]);
        }
      }
      return res;
    },
  },
  // 生命周期钩子
  created() {
    // 添加消息事件监听器
    window.addEventListener("message", this.routeChange);
  },
  beforeDestroy() {
    // 组件销毁前移除事件监听器，防止内存泄漏
    window.removeEventListener("message", this.routeChange);
  },
  mounted() {
    // 组件挂载后显示iframe
    this.fullscreenLoading = true;
    // 获取iframe DOM元素
    var iframe = document.getElementById(this.computedId);
    // 兼容性处理：添加加载完成事件
    if (iframe.attachEvent) {
      // IE兼容
      iframe.attachEvent("onload", this.postSystemInfo);
    } else {
      // 标准浏览器
      iframe.onload = this.postSystemInfo;
    }
    // 再次添加消息监听（确保能接收到消息）
    window.addEventListener("message", this.routeChange);
  },
  activated() {},
  methods: {
    /**
     * 向子iframe发送系统信息
     * @param {Event} event - 加载完成事件
     */
    postSystemInfo(event) {
      let userInfo = this.$store.state.user || {};
      var integrityurl = window.location.href;
      // 构造消息对象
      let msg = {
        type: "hite-outer-pageload",
        token: userInfo.token,
        url: integrityurl,
      };
      // 向子窗口发送消息
      document
        .getElementById(this.computedId)
        .contentWindow.postMessage(msg, this.url);
    },

    /**
     * 处理来自子窗口的路由变化消息
     * @param {MessageEvent} event - 消息事件对象
     */
    routeChange(event) {
      if (!event.data || !event.data.type) return;

      if (event.data.type === "hite-outer-pagechange") {
        // 处理页面变化事件
        const { categories } = this;
        // 使用防抖函数处理路由变化
        debouncedRouteChange({ event, categories, vm: this, queue });
      } else if (event.data.type === "hite-outer-mounted") {
        // 子iframe加载完成，执行队列中的任务
        this.runQueue();
      }
    },

    /**
     * 添加任务到队列
     * @param {Object} args - 参数对象
     * @param {*} args.item - 要添加到队列的任务项
     */
    addQueue(args = {}) {
      const { item } = args;
      queue.add(item);
    },

    /**
     * 执行队列中的所有任务
     */
    runQueue() {
      queue.run();
    },
  },
};
</script>

<style scoped></style>
