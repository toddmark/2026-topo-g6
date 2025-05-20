<template>
  <span :title="disabled ? '' : title" @click="handleClick">
    <i :class="cls">&#xe6cf;</i>
  </span>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.open-dialog-icon {
  cursor: pointer;
  color: #18afff;
  font-size: 16px;
  &.open-dialog-icon__disabled {
    color: #8e8e8e;
    cursor: not-allowed;
    opacity: 0.6;
  }
}
</style>
