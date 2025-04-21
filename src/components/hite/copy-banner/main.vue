<template>
  <div class="hite-copy-banner">
    <div class="header">
      <div class="title">
        <slot name="title"></slot>
      </div>
      <div class="btns">
        <div class="copy-btn" @click="(event) => handleClipboard({ event })">
          <i v-if="!isShowingSuccess" class="iconfont">&#xe6ea;</i>
          <i v-else class="iconfont">&#xe63a;</i>
          <span>复制</span>
        </div>
      </div>
    </div>
    <div class="body">
      <slot></slot>
    </div>
  </div>
</template>

<script src="./main.js"></script>

<style lang="scss" scoped>
.header {
  margin-top: 10px;
  border: 1px solid var(--basic-border-color);
  border-bottom: none;
  height: 36px;
  border-radius: 12px 12px 0 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 14px;
  .title {
    font-size: 12px;
    color: var(--basic-text-color);
  }
  .copy-btn {
    font-size: 13px;
    cursor: pointer;
    user-select: none;
    .iconfont {
      margin-right: 4px;
    }
  }
}
</style>
