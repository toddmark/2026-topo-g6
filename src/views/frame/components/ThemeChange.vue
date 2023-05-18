<template>
  <hite-dialog
    title="主题切换"
    :visible.sync="show"
    width="560px"
    height="336px"
    append-to-body
    destroy-on-close
    @close="$emit('update:visible', false)"
  >
    <el-radio-group v-model="themeType" @input="changeRadio">
      <el-radio-button label="light">明</el-radio-button>
      <el-radio-button label="dark">暗</el-radio-button>
    </el-radio-group>
    <div>
      <h1 style="color: var(--text-color); background: var(--bg-color)">
        验证行内样式
      </h1>
      <el-date-picker
        type="datetimerange"
        range-separator="至"
        start-placeholder="开始日期"
        end-placeholder="结束日期"
      >
      </el-date-picker>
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
