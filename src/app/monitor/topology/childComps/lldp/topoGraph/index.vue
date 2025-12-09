<template>
  <div class="topo-graph-container">
    <div class="topo-graph-wrapper">
      <!-- 工具栏 -->
      <TopoToolbar
        :parentVm="this"
      >
        <!-- 传递插槽内容给 TopoToolbar -->
        <template #help-slot>
          <slot name="help-slot"></slot>
        </template>
      </TopoToolbar>

      <!-- 主体内容区域 -->
      <div class="main-content">
        <!-- 拓扑图展示区域 - 使用封装后的组件 -->
        <TopoCanvas ref="topoCanvas"/>

        <!-- 可折叠的右侧列表抽屉 - 使用封装后的组件 -->
        <TopoDrawer
          :drawer-expanded="drawerExpanded"
          :device-list="deviceList"
          :connection-list="connectionList"
          @toggle-drawer="toggleDrawer"
          @view-device-detail="viewDeviceDetail"
        />
      </div>
    </div>
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.topo-graph-dialog {
  ::v-deep {
    .el-dialog__header {
      display: none;
    }
    .el-dialog {
      margin: 0 !important;
      width: 100% !important;
      height: 100% !important;
      max-width: 100%;
      max-height: 100%;
    }
    .el-dialog__body {
      padding: 0;
      height: 100%;
    }
  }
}

.topo-graph-wrapper {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.main-content {
  flex: 1;
  display: flex;
  overflow: hidden;
  position: relative;
}
</style>
