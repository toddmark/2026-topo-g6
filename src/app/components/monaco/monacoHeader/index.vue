<template>
  <div class="monaco-header">
    <div class="text-container">
      <div class="text" :title="text">{{ text }}</div>
    </div>
  </div>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
.monaco-header {
  display: flex;
  background: var(--monaco-diff-header-bg);
  color: var(--basic-font-color);
  .text-container {
    width: calc(50% - 15px);
    padding: 7px 7px 7px 60px;
  }
  .text {
    line-height: 22px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
}
</style>
