<template>
  <el-cascader
    class="hite-cascader"
    popper-class="hite-cascader"
    ref="cascader"
    v-model="innerValue"
    v-bind="$attrs"
    v-on="$listeners"
    @change="handleChange"
  ></el-cascader>
</template>
<script>
export default {
  name: "HiteCascader",
  props: {
    value: {},
    // change以后是否收起
    foldOnChange: {
      type: Boolean,
      default: false,
    },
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
  },
  data() {
    return {};
  },
  methods: {
    handleChange(...args) {
      // 如果需要收起
      if (this.foldOnChange) {
        const cascader = this.$refs.cascader;

        if (cascader) {
          cascader.toggleDropDownVisible(false);
        }
      }

      this.$emit("change", ...args);
    },
  },
};
</script>
