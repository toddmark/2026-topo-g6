<template>
  <hite-dialog
    :visible.sync="show"
    width="560px"
    @close="$emit('update:visible', false)"
  >
    <slot slot="title">
      <span class="el-dialog__title title">个人偏好</span>
    </slot>
    <el-form class="form hite-form">
      <!-- <el-form-item label="语言"> </el-form-item>
      <el-form-item label="字体"> </el-form-item> -->
      <el-form-item label="外观">
        <div class="appearance">
          <div
            :class="{ active: tab === 'dark' }"
            class="item"
            @click="changeTab('dark')"
          >
            <img src="@static/user-prefer/dark.svg" />
            <div class="text">极客黑</div>
          </div>
          <div
            :class="{ active: tab === 'light' }"
            class="item"
            @click="changeTab('light')"
          >
            <img src="@static/user-prefer/light.svg" />
            <div class="text">拂晓蓝</div>
          </div>
        </div>
      </el-form-item>
    </el-form>
    <div slot="footer" class="dialog-footer">
      <hite-button @click="close">关闭</hite-button>
    </div>
  </hite-dialog>
</template>

<script>
import userService from '@/api/userService';
export default {
  name: "UserPrefer",

  props: {
    visible: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      show: this.visible,
      tab: "dark",
      event: null,
    };
  },

  watch: {
    visible(val) {
      this.show = val;
    },
  },

  mounted() {
    const theme = window.localStorage.getItem("theme") || "light";
    this.tab = theme;
    this.resetBodyClass(theme);
  },

  beforeDestroy() {
    this.event = null;
  },

  methods: {
    close() {
      this.$emit("close");
    },
    changeTab(active) {
      this.tab = active;
      window.localStorage.setItem("theme", active);
      this.$store.dispatch("app/setTheme", active);
      this.resetBodyClass(active);

      this.event = new Event("localUpdated");
      this.event.key = "themeChange";
      this.event.value = active;
      document.dispatchEvent(this.event);
      userService.setSkin(active);
    },
    resetBodyClass(theme) {
      const arr = ["light", "dark"];
      arr.forEach((item) => {
        document.body.classList.remove(item);
      });
      document.body.classList.add(theme);
    },
  },
};
</script>

<style lang="scss" scoped>
.form {
  padding: 20px 58px 10px;
  .appearance {
    .item {
      display: inline-block;
      margin-right: 25px;
      width: 120px;
      height: 80px;
      cursor: pointer;
      border-radius: 8px;
      box-sizing: content-box;
      border: 2px solid rgba(#fff, 0);
      img {
        width: 100%;
        height: 100%;
        overflow: hidden;
      }
      &.active {
        border: 2px solid #147bf4;
        .text {
          opacity: 1;
        }
      }
      .text {
        text-align: center;
        font-size: 14px;
        opacity: 0.6;
        color: var(--text-color);
      }
    }
  }
}
</style>
