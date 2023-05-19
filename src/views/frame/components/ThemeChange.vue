<template>
  <hite-dialog
    :visible.sync="show"
    width="560px"
    height="336px"
    append-to-body
    destroy-on-close
    @close="$emit('update:visible', false)"
  >
    <slot slot="title">
      <span class="el-dialog__title title">主题切换</span>
    </slot>
    <el-radio-group v-model="themeType" @input="changeRadio">
      <el-radio-button label="dark">暗</el-radio-button>
      <el-radio-button label="light">明</el-radio-button>
    </el-radio-group>
    <div>
      <h3 style="color: var(--text-color); background: var(--bg-color)">
        1. 验证行内样式
      </h3>
      <h3 class="title">2. 验证 elementui 控件</h3>
      <el-date-picker
        type="datetimerange"
        range-separator="至"
        start-placeholder="开始日期"
        end-placeholder="结束日期"
      >
      </el-date-picker>
      <h3 class="title">3. 甚至可以替换图片</h3>
      <img
        style="
          background-image: var(--test-image);
          background-size: contain;
          background-repeat: no-repeat;
          background-position: center;
        "
        width="300"
        height="200"
      />
    </div>
    <div slot="footer" class="dialog-footer">
      <hite-button type="primary" @click="confirm">确定</hite-button>
      <hite-button @click="close">取消</hite-button>
    </div>
  </hite-dialog>
</template>

<script>
export default {
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      themeType: "dark",
      show: this.visible,
    };
  },
  watch: {
    visible(val) {
      this.show = val;
    },
  },
  mounted() {
    document.body.classList.add(this.themeType);
  },
  methods: {
    confirm(val) {
      this.$emit("confirm");
    },
    close() {
      this.$emit("close");
    },
    changeRadio(val) {
      const arr = ["light", "dark"];
      arr.forEach((item) => {
        document.body.classList.remove(item);
      });
      document.body.classList.add(val);
    },
  },
};
</script>
<style scoped>
.title {
  background-color: var(--bg-color);
  color: var(--text-color);
}
.el-dialog__wrapper .el-dialog__header .el-dialog__title {
  color: var(--text-color);
}
</style>
