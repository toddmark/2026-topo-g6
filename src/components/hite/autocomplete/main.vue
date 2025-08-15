<template>
  <el-autocomplete
    class="hite-autocomplete"
    popper-class="hite-autocomplete-popper"
    v-model="innerValue"
    v-bind="$attrs"
    v-on="$listeners"
  ></el-autocomplete>
</template>
<script>
export default {
  name: "HiteAutocomplete",
  model: {
    prop: "value",
    event: "change",
  },
  props: {
    value: {},
  },
  computed: {
    innerValue: {
      get() {
        return this.value;
      },
      set(value) {
        this.$emit("change", value);
      },
    },
  },
};
</script>

<style lang="scss">
div.hite-autocomplete-popper {
  width: auto !important;
  background-color: var(--select-el-input__inner-bg);
  border: 1px solid var(--basic-border-color);

  .el-scrollbar__wrap {
    padding: 6px 0;
    .el-autocomplete-suggestion__list > li {
      background-color: var(--select-el-input__inner-bg);
      border-radius: 4px 4px 4px 4px;
      color: var(--basic-font-color);
      margin-left: 5px;
      margin-right: 5px;
      padding: 0 11px;
      &:hover {
        background-color: var(--select-dropdown__item-hover-bg);
      }
    }
  }
}
</style>
