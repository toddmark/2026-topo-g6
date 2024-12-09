<template>
  <div class="scroll-box">
    <div class="scroll-wrapper" ref="scrollWrapper" @scroll="handleScroll">
      <slot></slot>
    </div>
    <div class="suspension-panel">
      <div class="btn-wrapper" v-show="showToTopBtn">
        <el-button class="btn to-top-btn" circle @click="scrollToTop">
          <i class="iconfont">&#xe66d;</i>
        </el-button>
      </div>
      <div class="btn-wrapper" v-show="showToBottomBtn">
        <el-button class="btn to-bottom-btn" circle @click="scrollToBottom">
          <i class="iconfont">&#xe66e;</i>
        </el-button>
      </div>
    </div>
  </div>
</template>

<script>
import { debounce } from "lodash";

export default {
  name: "HiteScrollBox",
  data() {
    return {
      showToTopBtn: true, // 控制显示/隐藏到顶部按钮
      showToBottomBtn: true, // 控制显示/隐藏到底部按钮
    };
  },
  mounted() {
    this.checkVisibility(); // 初始加载时检查是否显示按钮

    // 监听内容变化
    const observer = new MutationObserver(debounce(this.checkVisibility, 200)); // 节流回调
    observer.observe(this.$refs.scrollWrapper, {
      childList: true,
      subtree: true,
      attributes: true,
    });

    this.observer = observer;
  },
  beforeDestroy() {
    // 在销毁组件时，断开 MutationObserver
    if (this.observer) {
      this.observer.disconnect();
      this.observer = null;
    }
  },
  methods: {
    checkVisibility() {
      const scrollWrapper = this.$refs.scrollWrapper;
      const scrollTop = scrollWrapper.scrollTop;
      const scrollHeight = scrollWrapper.scrollHeight;
      const clientHeight = scrollWrapper.clientHeight;

      // 如果距离顶部小于200px，隐藏到顶部按钮
      this.showToTopBtn = scrollTop > 200;

      // 如果距离底部小于200px，隐藏到底部按钮
      this.showToBottomBtn = scrollHeight - scrollTop - clientHeight > 200;
    },
    handleScroll() {
      this.checkVisibility(); // 滚动时检查按钮的显示状态
    },
    scrollToTop() {
      this.$refs.scrollWrapper.scrollTo({
        left: 0,
        top: 0,
        behavior: "smooth",
      });
    },
    scrollToBottom() {
      const scrollWrapper = this.$refs.scrollWrapper;
      scrollWrapper.scrollTo({
        left: 0,
        top: scrollWrapper.scrollHeight,
        behavior: "smooth",
      });
    },
  },
};
</script>

<style lang="scss" scoped>
.scroll-box {
  height: 100%;
  position: relative;
  .scroll-wrapper {
    height: 100%;
    overflow: auto;
  }
  .suspension-panel {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    justify-content: flex-end;
    position: absolute;
    right: 28px;
    bottom: 28px;
    z-index: 1000;
    .btn-wrapper + .btn-wrapper {
      margin-top: 12px;
    }
    .btn-wrapper {
      opacity: 0.3;
      transition: opacity 200ms;
      box-shadow: 0 2px 8px rgba(50, 50, 50, 0.04);
      border-radius: 50%;
      &:hover {
        opacity: 1;
        box-shadow: 0 0 5px #dddddd;
      }
    }
  }
}
</style>
