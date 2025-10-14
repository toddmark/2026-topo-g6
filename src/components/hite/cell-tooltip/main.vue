<template>
  <hite-tooltip
    class="link-tooltip-container"
    :manual="manual"
    :content="content"
    effect="dark"
    placement="top"
  >
    <div class="link-tooltip">
      <hite-placeholder :value="value" use-default-slot>
        <a
          v-if="isLink"
          class="link-tooltip-text link-tooltip-a"
          style="color: #18afff"
          @click="handleClick"
        >
          <template v-if="useDefaultSlot">
            <slot></slot>
          </template>
          <template v-else>{{ value }}</template>
        </a>
        <span v-else class="link-tooltip-text">
          <template v-if="useDefaultSlot">
            <slot></slot>
          </template>
          <template v-else>{{ value }}</template>
        </span>
      </hite-placeholder>
    </div>
  </hite-tooltip>
</template>

<script>
export default {
  name: "HiteCellTooltip",
  props: {
    value: {},
    isLink: {
      type: Boolean,
      default: false,
    },
    useDefaultSlot: {
      type: Boolean,
      default: false,
    },
    manual: {
      type: Boolean,
      default: false,
    },
  },
  computed: {
    content() {
      const value = this.value;
      if (value === null || value === undefined) {
        return "";
      }
      if (typeof value === "object") {
        return JSON.stringify(value);
      }
      if (Array.isArray(value)) {
        return value.join(", ");
      }
      return String(value);
    },
  },
  methods: {
    handleClick(e) {
      this.$emit("click", e);
    },
  },
};
</script>

<style lang="scss" scoped>
.link-tooltip-container {
  color: var(--basic-font-color);
  display: block;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.link-tooltip {
  display: block;
  .link-tooltip-text {
    display: block;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
  .link-tooltip-a {
    color: #18afff;
  }
}
</style>
