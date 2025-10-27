<template>
  <div class="topo-graph-container">
    <div class="topo-graph-wrapper">
      <!-- 工具栏 -->
      <div class="toolbar">
        <el-button @click="handleRefresh">刷新</el-button>
        <el-button @click="handleExport">导出</el-button>
        <el-button @click="handleFullScreen" v-if="!isFullScreen"
          >全屏</el-button
        >
        <el-button @click="handleExitFullScreen" v-else>退出全屏</el-button>
        <el-button @click="handleZoomIn">放大</el-button>
        <el-button @click="handleZoomOut">缩小</el-button>
        <el-button @click="handleReset">重置</el-button>
      </div>

      <!-- 主体内容区域 -->
      <div class="main-content">
        <!-- 拓扑图展示区域 -->
        <div
          ref="topoGraph"
          class="graph-container"
          :class="{ fullscreen: isFullScreen }"
        >
          <!-- 拓扑图内容将在这里渲染 -->
          <div class="graph-placeholder">拓扑图展示区域</div>
        </div>

        <!-- 可折叠的右侧列表抽屉 -->
        <div
          class="drawer-container"
          :class="{ 'drawer-expanded': drawerExpanded }"
        >
          <div class="drawer-toggle" @click="toggleDrawer">
            <i
              :class="
                drawerExpanded ? 'el-icon-arrow-right' : 'el-icon-arrow-left'
              "
            ></i>
          </div>
          <div class="drawer-content" v-if="drawerExpanded">
            <el-tabs v-model="activeTab">
              <el-tab-pane label="设备列表" name="devices">
                <div class="device-list">
                  <el-table :data="deviceList" height="calc(100vh - 200px)">
                    <el-table-column
                      prop="name"
                      label="设备名称"
                    ></el-table-column>
                    <el-table-column prop="ip" label="IP地址"></el-table-column>
                    <el-table-column
                      prop="type"
                      label="设备类型"
                    ></el-table-column>
                    <el-table-column label="操作">
                      <template slot-scope="scope">
                        <el-button
                          type="text"
                          @click="viewDeviceDetail(scope.row)"
                          >详情</el-button
                        >
                      </template>
                    </el-table-column>
                  </el-table>
                </div>
              </el-tab-pane>
              <el-tab-pane label="连接信息" name="connections">
                <div class="connection-list">
                  <el-table :data="connectionList" height="calc(100vh - 200px)">
                    <el-table-column
                      prop="source"
                      label="源设备"
                    ></el-table-column>
                    <el-table-column
                      prop="target"
                      label="目标设备"
                    ></el-table-column>
                    <el-table-column prop="port" label="端口"></el-table-column>
                    <el-table-column
                      prop="status"
                      label="状态"
                    ></el-table-column>
                  </el-table>
                </div>
              </el-tab-pane>
            </el-tabs>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: "TopoGraph",
  data() {
    return {
      isFullScreen: false,
      drawerExpanded: true,
      activeTab: "devices",
      deviceList: [
        // 示例数据
        { name: "交换机1", ip: "192.168.1.1", type: "核心交换机" },
        { name: "交换机2", ip: "192.168.1.2", type: "接入交换机" },
        { name: "路由器1", ip: "192.168.1.3", type: "边界路由器" },
      ],
      connectionList: [
        // 示例数据
        {
          source: "交换机1",
          target: "交换机2",
          port: "GE1/0/1 - GE1/0/1",
          status: "正常",
        },
        {
          source: "交换机2",
          target: "路由器1",
          port: "GE1/0/2 - GE1/0/1",
          status: "正常",
        },
      ],
    };
  },
  methods: {
    handleRefresh() {
      // 刷新拓扑图逻辑
      console.log("刷新拓扑图");
    },
    handleExport() {
      // 导出拓扑图逻辑
      console.log("导出拓扑图");
    },
    handleFullScreen() {
      this.isFullScreen = true;
    },
    handleExitFullScreen() {
      this.isFullScreen = false;
    },
    handleZoomIn() {
      // 放大逻辑
      console.log("放大");
    },
    handleZoomOut() {
      // 缩小逻辑
      console.log("缩小");
    },
    handleReset() {
      // 重置视图逻辑
      console.log("重置");
    },
    toggleDrawer() {
      this.drawerExpanded = !this.drawerExpanded;
    },
    viewDeviceDetail(device) {
      // 查看设备详情
      console.log("查看设备详情:", device);
    },
  },
};
</script>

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

.toolbar {
  padding: 10px;
  background-color: #f5f5f5;
  border-bottom: 1px solid #e0e0e0;
  display: flex;
  gap: 10px;
}

.main-content {
  flex: 1;
  display: flex;
  overflow: hidden;
  position: relative;
}

.graph-container {
  flex: 1;
  background-color: #fff;
  overflow: hidden;
  position: relative;

  &.fullscreen {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 1000;
  }

  .graph-placeholder {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 100%;
    color: #999;
    font-size: 18px;
  }
}

.drawer-container {
  position: absolute;
  right: 0;
  top: 0;
  bottom: 0;
  height: 100%;
  z-index: 100;
  display: flex;

  &.drawer-expanded {
    width: 300px;
  }
}

.drawer-toggle {
  width: 20px;
  background-color: #e0e0e0;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background-color 0.3s;

  &:hover {
    background-color: #ccc;
  }
}

.drawer-content {
  width: 280px;
  background-color: #fff;
  border-left: 1px solid #e0e0e0;
  padding: 10px;
  overflow-y: auto;
}

.device-list,
.connection-list {
  height: calc(100% - 50px);
}
</style>
