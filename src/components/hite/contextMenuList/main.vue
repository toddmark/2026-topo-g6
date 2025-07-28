<template>
  <div class="g6-tooltip-hite" v-show="options.length">
    <ul class="context-menu-ul">
      <li
        v-for="item in options"
        :key="item.label + item.index"
        @click="handleClick({ item })"
      >
        <span>{{ item.label }}</span>
      </li>
    </ul>
  </div>
</template>
<script>
export default {
  name: "HiteContextMenuList",
  props: {
    options: {
      type: Array,
      default: () => [],
    },
  },
  methods: {
    handleClick({ item }) {
      this.$emit("click", { item });
    },
  },
};
</script>
<style lang="scss">
.g6-tooltip-hite {
  width: 140px;
  background: var(--basic-bg-color);
  box-shadow: 0px 0px 6px 0px rgba(0, 0, 0, 0.2);
  border-radius: 4px 4px 4px 4px;
  opacity: 1;
  border: 1px solid var(--basic-border-color);
  position: absolute;
  z-index: 9999;
  .context-menu-ul {
    padding: 0;
    margin-top: 7px;
    margin-bottom: 7px;
    li {
      padding: 0 27px;
      height: 32px;
      line-height: 32px;
      color: var(--basic-font-color);
      font-size: 14px;
      font-weight: 400;
      text-align: left;
      cursor: pointer;
      &:hover {
        background: rgba(20, 123, 244, 0.2);
        color: #39adff;
      }
    }
  }
}
</style>
