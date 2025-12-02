<template>
  <div class="hite-permission-mask">
    <template v-if="$hasPermission(value)">
      <slot></slot>
    </template>
    <template v-else-if="useDefaultMask">
      <div class="hite-permission-default-mask">
        <span class="mask-text">{{ defaultText }}</span>
      </div>
    </template>
    <template v-else>
      <slot name="mask"></slot>
    </template>
  </div>
</template>

<script src="./main.js"></script>

<style lang="scss" scoped>
.hite-permission-default-mask {
  height: 140px;
  background-color: var(--dashboard-bg);
  display: flex;
  justify-content: center;
  align-items: center;
  .mask-text {
    font-weight: 400;
    font-size: 14px;
    color: var(--basic-font-color);
    line-height: 22px;
  }
}
</style>
