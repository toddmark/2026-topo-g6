<template>
  <div class="hite-common-card">
    <div class="header">
      <div class="title">
        <span v-if="title">{{ title }}</span>
        <template v-else>
          <slot name="title"></slot>
        </template>
      </div>
    </div>
    <div class="card-content">
      <slot></slot>
    </div>
  </div>
</template>

<script src="./main.js"></script>

<style lang="scss" scoped>
.hite-common-card {
  border: 1px solid var(--basic-border-color);
  border-radius: 8px;
  overflow: hidden;
  .header {
    background: var(--el-collapse-item__header-bg);
    border-bottom: 1px solid var(--basic-border-color);
    padding: 7px 20px;
    position: relative;
    &::before {
      content: "";
      position: absolute;
      left: 0;
      top: 50%;
      transform: translateY(-50%);
      width: 2px;
      height: 15px;
      background: #1890ff;
    }
    .title {
      font-size: 14px;
      font-weight: 600;
      color: var(--basic-font-color);
      line-height: 22px;
    }
  }
}
</style>
