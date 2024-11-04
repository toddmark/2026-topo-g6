<template>
  <el-cascader
    class="hite-cascader"
    popper-class="hite-cascader"
    v-model="innerValue"
    v-bind="$attrs"
    v-on="$listeners"
  ></el-cascader>
</template>
<script>
export default {
  name: "HiteCascader",
  props: {
    value: {},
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
};
</script>
