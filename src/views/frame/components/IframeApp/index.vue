<template>
  <!-- 主应用容器 -->
  <div id="iframe-app">
    <!-- -->
    <app-main />
  </div>
</template>

<script>
// 导入子组件
import AppMain from "../AppMain.vue";

/**
 * IframeApp 组件：用于嵌入主应用的 iframe 容器
 *
 * 该组件负责处理来自父窗口的消息，包括路由变化和初始化完成消息
 * 并提供相应的生命周期钩子和方法来管理 iframe 的生命周期
 */
export default {
  name: "HportalIframe", // 组件名称
  components: {
    AppMain, // 注册子组件
  },

  // 组件数据
  data() {
    return {}; // 无状态数据
  },

  // 生命周期钩子
  created() {
    // 添加消息监听器，处理来自父窗口的消息
    window.addEventListener("message", this.routeChange);
    // 发送初始化完成消息给父窗口
    this.postInitial();
  },

  // 组件销毁前清理
  beforeDestroy() {
    // 移除消息监听器，防止内存泄漏
    window.removeEventListener("message", this.routeChange);
  },

  methods: {
    /**
     * 处理来自父窗口的路由变化消息
     * @param {MessageEvent} event - 消息事件对象
     */
    routeChange(event) {
      // 检查消息类型是否为内部页面变化
      if (event.data && event.data.type === "hite-inner-pagechange") {
        // 执行页面跳转
        this.$toPage(event.data.to);
      }
    },

    /**
     * 向父窗口发送初始化完成消息
     * 通知父窗口当前iframe已加载完成
     */
    postInitial() {
      const data = {
        type: "hite-outer-mounted", // 消息类型：外部挂载完成
      };
      // 向父窗口发送消息
      window.top.postMessage(data, "*");
    },
  },
};
</script>
