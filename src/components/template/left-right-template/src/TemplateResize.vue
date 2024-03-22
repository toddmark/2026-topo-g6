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
    <div class="hidden-middle">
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
  computed: {},
  data() {
    return {
      $pageDirty: false,
      lwidth: this.leftWidth,
      isUnfold: true, // 是否展开状态
      switchIcon:
        window.localStorage.getItem("theme") === "light"
          ? "to-left-light"
          : "to-left-dark",
    };
  },
  created() {},
  mounted() {
    this.updateWidth();
    window.addEventListener("setItemEvent", (e) => {
      if (e.key === "theme") {
        let temp = this.switchIcon;
        if (e.newValue === "dark") {
          temp = temp.replace("light", e.newValue);
        } else {
          temp = temp.replace("dark", e.newValue);
        }
        this.switchIcon = temp;
      }
    });
  },
  methods: {
    updateWidth() {
      let resize = document.querySelector(".hidden-middle");
      const _this = this;
      resize.onmousedown = function (e) {
        // resize.style.background = "#818181"
        let startX = e.clientX;
        // resize.left = resize.offsetLeft
        document.onmousemove = function (e) {
          let endX = e.clientX;
          let moveLen = endX - startX;
          startX = endX;
          _this.lwidth += moveLen;
        };
        document.onmouseup = function () {
          document.onmousemove = null;
          document.onmouseup = null;
        };
        return false;
      };
    },

    closeLeft() {
      this.isUnfold = !this.isUnfold;
      this.switchIcon = this.isUnfold
        ? this.$$theme == "dark"
          ? "to-left-dark"
          : "to-left-light"
        : this.$$theme == "dark"
        ? "to-right-dark"
        : "to-right-light";
      this.$emit("closeLeft");
    },

    switchEnter() {
      this.switchIcon = this.isUnfold
        ? this.$$theme == "dark"
          ? "to-left-hover-dark"
          : "to-left-hover-light"
        : this.$$theme == "dark"
        ? "to-right-hover-dark"
        : "to-right-hover-light";
    },
    switchLeave() {
      this.switchIcon = this.isUnfold
        ? this.$$theme == "dark"
          ? "to-left-dark"
          : "to-left-light"
        : this.$$theme == "dark"
        ? "to-right-dark"
        : "to-right-light";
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
    z-index: 3000;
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
    &:hover {
      cursor: col-resize;
      .hidden-middle-inner {
        // background: var(--right-main-section-border-left);
      }
    }
  }
}
</style>
