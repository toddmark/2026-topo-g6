<template>
  <div class="fru-class-checkbox-group">
    <div class="title">类型：</div>
    <div class="options">
      <div
        class="option"
        v-for="opt in options"
        :key="opt.value"
        @click="() => handleOptClick({ option: opt })"
      >
        <div class="label">{{ opt.label }}</div>
        <div class="icon-wrapper">
          <i v-if="value[opt.value]" class="iconfont view" title="显示">&#xe6e9;</i>
          <i v-else class="iconfont hide" title="隐藏">&#xe6e8;</i>
        </div>
      </div>
    </div>
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.fru-class-checkbox-group {
  display: flex;
  color: var(--basic-font-color);
  .title {
    margin-top: 12px;
    line-height: 22px;
  }
  .options {
    display: flex;
    flex-wrap: wrap;
    flex: 1;
    margin-left: -16px;
  }
  .option {
    user-select: none; // 禁止选中文字;
    display: flex;
    margin-top: 12px;
    line-height: 22px;
    margin-left: 16px;
    cursor: pointer;
    .icon-wrapper {
      margin-left: 4px;
      .iconfont {
        color: var(--el-tree-node__content-active-color);
      }
    }
  }
}
</style>
