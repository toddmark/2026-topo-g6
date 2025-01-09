<template>
  <span class="hite-placeholder" @click="handleClick">
    <template v-if="!__isEmptyStrOrNull(value)">
      <template v-if="useDefaultSlot">
        <slot></slot>
      </template>
      <template v-else>
        <span class="hite-placeholder-value">{{ value }}</span>
      </template>
    </template>
    <template v-else>
      <span class="hite-placeholder-text">{{ placeholder }}</span>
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
  },
  methods: {
    handleClick() {
      this.$emit("click");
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
