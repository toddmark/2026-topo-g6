<template>
  <hite-dialog
    :visible="visible"
    :title="title"
    width="70%"
    height="80%"
    @close="handleClose"
  >
    <div class="lldp-neighbor-discovery-container" v-loading="loading">
      <Topograph ref="topoGraph"
        @changeLoading="handleChangeLoading"
      >
        <!-- 传递自定义内容到 TopoToolbar 的快捷帮助部分 -->
        <template #help-slot>
          <HelpSolt />
        </template>
      </Topograph>
    </div>
    <div slot="footer" class="dialog-footer">
      <hite-button @click="handleClose">关闭</hite-button>
    </div>
  </hite-dialog>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.lldp-neighbor-discovery-container {
  width: 100%;
  height: 100%;
  position: relative;
}
</style>
