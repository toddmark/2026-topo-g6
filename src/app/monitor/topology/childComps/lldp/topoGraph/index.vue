<template>
  <div class="topo-graph-container">
    <div class="topo-graph-wrapper">
      <!-- 工具栏 -->
      <TopoToolbar />

      <!-- 主体内容区域 -->
      <div class="main-content">
        <!-- 拓扑图展示区域 -->
        <div
          ref="topoGraph"
          class="graph-container"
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
                    <el-table-column label="操作" width="120">
                      <template slot-scope="scope">
                        <el-button
                          size="mini"
                          type="text"
                          @click="viewDeviceDetail(scope.row)"
                          >查看详情</el-button
                        >
                      </template>
                    </el-table-column>
                  </el-table>
                </div>
              </el-tab-pane>
              <el-tab-pane label="连接列表" name="connections">
                <div class="connection-list">
                  <el-table
                    :data="connectionList"
                    height="calc(100vh - 200px)"
                  >
                    <el-table-column
                      prop="source"
                      label="源设备"
                    ></el-table-column>
                    <el-table-column
                      prop="target"
                      label="目标设备"
                    ></el-table-column>
                    <el-table-column
                      prop="port"
                      label="连接端口"
                    ></el-table-column>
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

    <!-- 设备详情弹窗 -->
    <el-dialog
      :visible.sync="dialogVisible"
      class="topo-graph-dialog"
    >
      <topo-detail v-if="dialogVisible" />
    </el-dialog>
  </div>
</template>

<script>
import TopoToolbar from "./toolbar/index.vue";

export default {
  name: "TopoGraph",
  components: {
    TopoToolbar
  },
  data() {
    return {
      isFullScreen: false,
      drawerExpanded: true,
      dialogVisible: false,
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
    background-color: #d0d0d0;
  }
}

.drawer-content {
  width: 280px;
  background-color: #fff;
  box-shadow: -2px 0 8px rgba(0, 0, 0, 0.15);
  overflow-y: auto;
}

.device-list,
.connection-list {
  padding: 10px;
}
</style>
