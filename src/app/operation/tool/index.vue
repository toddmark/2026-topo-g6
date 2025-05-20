<template>
  <div class="container operation-tool" v-loading="loading">
    <template v-if="tools.length > 0">
      <div class="tools-container">
        <tool-card
          v-for="tool in tools"
          :key="tool.id"
          :tool="tool"
          :selectedTool="selectedTool"
          @click="handleClick"
          @dblclick="handleDblClick"
        />
      </div>
    </template>
    <hite-null-data v-else text="暂无数据" />
    <tools-dialog :config="act"></tools-dialog>
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.operation-tool {
  padding: 6px;
  .tools-container {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(330px, 1fr));
    grid-gap: 6px;
  }
}
</style>
