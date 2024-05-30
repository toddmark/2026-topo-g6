<template>
  <div class="template_resize_container" :style="{ height: height }">
    <div
      :class="isUnfold ? '' : 'fold'"
      class="left-side"
      :style="isUnfold ? 'width: ' + lwidth + 'px;' : 'width: 0px;'"
    >
      <slot name="leftside"></slot>
      <div
        v-if="$attrs.showSwitch"
        class="switch-div"
        @mouseover="switchEnter"
        @mouseout="switchLeave"
        @click="closeLeft"
      >
        <svg-icon
          :icon-class="switchIcon"
          :key="switchIcon"
          style="width: 10px; height: 120px; margin-left: -1px"
        />
      </div>
    </div>
    <div :class="['hidden-middle', { 'resize': !$attrs.noresize}]" ref="resizeBar">
      <div class="hidden-middle-inner"></div>
    </div>
    <div class="right-side" :style="{}">
      <slot name="rightside"></slot>
    </div>
  </div>
</template>

<script>
export default {
  name: "templateResize",
  props: {
    leftWidth: {
      type: Number,
      default: 200,
    },
    height: {
      type: String,
      default: "100%",
    },
  },
  computed: {
    switchIcon() {
      return (this.isUnfold ? "to-left" : "to-right") + (this.isHover ? "-hover" : "") + (this.$$theme === 'light' ? "-light" : "-dark");
    }
  },
  data() {
    return {
      $pageDirty: false,
      lwidth: this.leftWidth,
      isUnfold: true, // 是否展开状态
      isHover: false, //是否鼠标悬浮状态
    };
  },
  created() {
  },
  mounted() {
    !this.$attrs.noresize && this.updateWidth();
  },
  beforeDestroy() {
    this.$refs.resizeBar.onmousedown = null;
    document.onmousemove = null;
    document.onmouseup = null;
  },
  methods: {
    updateWidth() {
      this.$refs.resizeBar.onmousedown = e => {
        let startX = e.clientX;
        document.onmousemove = e => {
          let endX = e.clientX;
          let moveLen = endX - startX;
          startX = endX;
          this.lwidth += moveLen;
        };
        document.onmouseup = () => {
          document.onmousemove = null;
          document.onmouseup = null;
        };
        return false;
      };
    },

    closeLeft() {
      this.isUnfold = !this.isUnfold;
      this.isHover = false;
      this.$emit("closeLeft");
    },

    switchEnter() {
      this.isHover = true;
    },
    switchLeave() {
      this.isHover = false;
    },
  },
};
</script>
<style lang="scss" scoped>
.template_resize_container {
  position: relative;
  display: flex;
  height: 100%;
  background: var(--basic-bg-color);

  .left-side {
    position: relative;

    .switch-div {
      width: 10px;
      height: 120px;
      position: absolute;
      right: -10px;
      top: 50%;
      transform: translateY(-50%);
      cursor: pointer;
      z-index: 3000;
    }
  }

  .fold {
    .leftsideBody {
      padding: 0;
      overflow: hidden;
    }
  }

  .right-side {
    margin-left: -5px;
    flex: 1;
    overflow: hidden;
  }

  .hidden-middle {
    position: relative;
    z-index: 2000;
    width: 5px;
    height: 100%;
    padding-left: 2px;
    padding-right: 2px;
    // margin-left: -2px;
    // margin-right: -3px;
    background-color: transparent;

    .hidden-middle-inner {
      height: 100%;
      width: 1px;
      background: transparent;
    }

    &.resize {
      &:hover {
        cursor: col-resize;
  
        .hidden-middle-inner {
          // background: var(--right-main-section-border-left);
        }
      }
    }
  }
}
</style>
