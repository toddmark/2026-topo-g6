<template>
  <div
    class="resource-value"
    :class="{ 'resource-value-readonly': readonly || data.column }"
  >
    <hite-cascader
      v-if="!readonly"
      v-model="innerValue"
      :options="options"
      :props="cascaderProps"
      :disabled="readonly || !data.column"
    >
    </hite-cascader>
    <template v-else>
      <hite-enum v-model="innerValue" :options="options" />
      <span v-if="__isNotEmpty(data.compareValue)"
        >（{{ data.compareValue }}）</span
      >
    </template>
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
