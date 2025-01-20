<template>
  <div
    class="tool-card-container"
    :class="cls"
    @click="handleClick"
    @dblclick="handleDblClick"
  >
    <div class="left">
      <div class="icon-container">
        <svg-icon
          style="width: 54px; height: 54px; margin: 5px"
          :icon-class="tool.icon"
        />
      </div>
    </div>
    <div class="right">
      <div class="label">{{ tool.label }}</div>
      <div class="desc" :title="tool.description">
        {{ tool.description }}{{ tool.description }}
      </div>
    </div>
  </div>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
.tool-card-container {
  user-select: none;
  padding: 24px 24px 16px;
  display: flex;
  cursor: pointer;
  border-radius: 8px;
  box-shadow: 2px 4px 12px #00000014;
  border: 1px solid var(--basic-border-color);
  transition: box-shadow, transform 0.3s cubic-bezier(0, 0, 0.5, 1);
  &:hover {
    box-shadow: 2px 4px 16px #00000029;
    transform: scale3d(1.01, 1.01, 1.01);
  }
  &.selected {
    background: var(--basic-bg-color);
    border: 1px solid #46a0fc;
  }
  .left {
    .icon-container {
      border-radius: 4px;
      background: rgba(196, 205, 218, 0.2);
    }
  }
  .right {
    margin-left: 16px;
    .label {
      color: var(--basic-font-color);
      font-size: 20px;
      font-weight: 600;
      text-align: left;
      white-space: nowrap;
      line-height: 28px;
    }
    .desc {
      height: 66px;
      line-height: 22px;
      color: var(--operation-tool-card-description-color);
      font-size: 14px;
      text-align: left;
      margin-top: 6px;
      word-break: break-all;
      overflow: hidden;
      text-overflow: ellipsis;
      display: -webkit-box;
      -webkit-line-clamp: 3;
      -webkit-box-orient: vertical;
    }
  }
}
</style>
