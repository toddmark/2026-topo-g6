<template>
  <div
    class="resource-value"
    :class="{ 'resource-value-readonly': readonly || data.column }"
  >
    <hite-cascader
      v-model="innerValue"
      :options="options"
      :props="cascaderProps"
      :disabled="readonly || !data.column"
    >
    </hite-cascader>
  </div>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
.resource-value {
  width: 100%;
  display: flex;
  align-items: center;
  &.resource-value-readonly {
    ::v-deep {
      .el-input .el-input__inner[disabled] {
        padding: 0;
        border: none;
        background-color: var(--filter-panel-el-tree-node-bg);
      }
    }
  }
}
</style>
