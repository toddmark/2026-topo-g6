<template>
  <div class="scroll-box">
    <div class="scroll-wrapper" ref="scrollWrapper" @scroll="handleScroll">
      <slot></slot>
    </div>
    <div class="suspension-panel">
      <slot name="suspension-before"></slot>
      <div
        v-if="isShowToTopBtn"
        class="btn-wrapper"
        v-show="showToTopBtn"
        title="回到顶部"
      >
        <el-button class="btn to-top-btn" circle @click="scrollToTop">
          <i class="iconfont">&#xe66d;</i>
        </el-button>
      </div>
      <div
        v-if="isShowToBottomBtn"
        class="btn-wrapper"
        v-show="showToBottomBtn"
        title="回到底部"
      >
        <el-button class="btn to-bottom-btn" circle @click="scrollToBottom">
          <i class="iconfont">&#xe66e;</i>
        </el-button>
      </div>
      <slot name="suspension-after"></slot>
    </div>
  </div>
</template>

<script>
import DebounceUtil from "@/utils/lodash/debounceUtil";
import ResizeObserverUtil, {
  heightChangingCondition,
} from "@/utils/resizeObserverUtil.js";
import MutationObserverUtil from "@/utils/mutationObserverUtil";

export default {
  name: "HiteScrollBox",
  props: {
    isShowToTopBtn: {
      type: Boolean,
      default: true,
    },
    isShowToBottomBtn: {
      type: Boolean,
      default: true,
    },
  },
  data() {
    return {
      showToTopBtn: true, // 控制显示/隐藏到顶部按钮
      showToBottomBtn: true, // 控制显示/隐藏到底部按钮
      resizeObserverUtil: new ResizeObserverUtil(),
      mutationObserverUtil: new MutationObserverUtil(),
      debounceUtil: new DebounceUtil(),
    };
  },
  created() {
    this.debounceUtil.add(this.checkVisibility, 200);
  },
  mounted() {
    this.debounceUtil.call(this.checkVisibility); // 初始加载时检查是否显示按钮

    this.mutationObserverUtil.addListener({
      dom: this.$refs.scrollWrapper,
      handler: () => this.debounceUtil.call(this.checkVisibility),
      timeout: 0,
      options: {
        childList: true,
        subtree: true,
        attributes: true,
      },
    });

    this.resizeObserverUtil.addResizeListener({
      dom: this.$refs.scrollWrapper,
      condition: heightChangingCondition,
      handler: () => this.debounceUtil.call(this.checkVisibility),
      timeout: 0,
    });
  },
  beforeDestroy() {
    this.mutationObserverUtil.removeListener();
    this.debounceUtil.removeAll();
    this.resizeObserverUtil.removeResizeListener();

    this.mutationObserverUtil = null;
    this.debounceUtil = null;
    this.resizeObserverUtil = null;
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
      this.debounceUtil.call(this.checkVisibility);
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
        box-shadow: 0 0 5px var(--basic-border-color);
      }
    }
  }
}
</style>
