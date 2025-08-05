<template>
  <span class="hite-placeholder" @click="handleClick">
    <template v-if="!__isEmptyStrOrNull(value)">
      <template v-if="useDefaultSlot">
        <slot></slot>
      </template>
      <template v-else>
        <span :class="valueClass()">{{ value }}</span>
      </template>
    </template>
    <template v-else>
      <span :class="textClass()">{{ placeholder }}</span>
    </template>
  </span>
</template>
<script>
export default {
  name: "HitePlaceholder",
  props: {
    value: {},
    placeholder: {
      type: String,
      default: "--",
    },
    useDefaultSlot: {
      type: Boolean,
      default: false,
    },
    placeholderClass: {
      type: String,
      default: "",
    },
  },
  methods: {
    handleClick() {
      this.$emit("click");
    },
    valueClass() {
      const classList = ["hite-placeholder-value"];

      if (this.placeholderClass) {
        classList.push(this.placeholderClass);
      }

      return classList;
    },
    textClass() {
      const classList = ["hite-placeholder-text"];

      if (this.placeholderClass) {
        classList.push(this.placeholderClass);
      }

      return classList;
    },
  },
};
</script>
<style lang="scss" scoped>
.hite-placeholder-value,
.hite-placeholder-text {
  color: var(--basic-font-color);
  white-space: pre;
}
</style>
