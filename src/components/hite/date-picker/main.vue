<template>
  <el-date-picker
    class="hite-date-editor"
    v-model="innerValue"
    :popper-class="popperCls"
    v-bind="$attrs"
    v-on="$listeners"
  >
  </el-date-picker>
</template>
<script>
export default {
  name: "HiteDatePicker",
  props: {
    value: {},
    nowBtnHidden: {
      type: Boolean,
      default: false,
    },
    popperClass: {
      type: String,
      default: "",
    },
  },
  data() {
    return {};
  },
  computed: {
    innerValue: {
      get() {
        return this.value;
      },
      set(value) {
        this.$emit("input", value);
      },
    },
    popperCls() {
      const { nowBtnHidden, popperClass } = this;
      const popperCls = ["hite-date-picker"];

      if (popperClass) {
        popperCls.push(popperClass);
      }

      if (nowBtnHidden) {
        popperCls.push("hite-date-picker--hidden-now-btn");
      }

      return popperCls.join(" ");
    },
  },
};
</script>
