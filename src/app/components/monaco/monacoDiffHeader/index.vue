<template>
  <div class="monaco-diff-header">
    <div class="left">
      <div class="text" :title="leftText">{{ leftText }}</div>
    </div>
    <div class="right">
      <div class="text" :title="rightText">{{ rightText }}</div>
    </div>
  </div>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
.monaco-diff-header {
  display: flex;
  background: var(--monaco-diff-header-bg);
  color: var(--basic-font-color);
  .left {
    width: calc(50% - 15px);
    padding: 7px 7px 7px 60px;
  }
  .right {
    padding: 7px 7px 7px 60px;
    flex: 1;
    box-shadow: -4px 0px 6px 0px rgba(0, 0, 0, 0.04);
    border-left: 1px solid var(--basic-border-color);
  }
  .text {
    line-height: 22px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
}
</style>
