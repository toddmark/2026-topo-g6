<template>
  <div class="drawer-list-container">
    <div class="drawer-list-header">
      <div class="header-item">
        <el-checkbox
          class="header-checkbox"
          v-model="allChecked"
          @change="handleCheckAll"
        ></el-checkbox>
        <hite-button @click="handleAddClick">入库</hite-button>
        <hite-button @click="handleAddClick" style="margin-left: 0px">链路变更</hite-button>
      </div>
      <div class="header-item">
        <span
          >MAC厂商翻译
          <el-checkbox
            class="header-checkbox"
            v-model="translateChecked"
            @change="handleTranslateCheck"
          ></el-checkbox>
        </span>
        <hite-select
          v-model="infoMode"
          placeholder="信息展示模式"
          style="width: 120px; margin-left: 10px"
        >
          <el-option label="完整信息" value="full"></el-option>
          <el-option label="简约信息" value="simple"></el-option>
        </hite-select>
      </div>
    </div>
    <div class="custom-table">
      <div class="table-item" v-for="(item, index) in tableData" :key="index">
        <!-- 第一行：check框 + tag标签 + 操作图标 -->
        <div class="table-row first-row">
          <div class="left-content">
            <el-checkbox v-model="item.checked"></el-checkbox>
            <el-tag
              v-if="item.lldpState === LLDP_STATE.ADD_DEVICE"
              class="device-add"
              >新增设备</el-tag
            >
            <el-tag
              v-if="item.lldpState === LLDP_STATE.ADD_LINK"
              class="link-add"
              >新增链路</el-tag
            >
            <el-tag
              v-if="item.lldpState === LLDP_STATE.CHANGE_LINK"
              class="link-change"
              >链路变更</el-tag
            >
          </div>
          <div class="right-content">
            <el-button type="text" size="small">
              <!-- 定位 -->
              <span class="ope-icon" @click="handleLocateClick(item)">
                <i class="iconfont">&#xe6f6;</i>
              </span>
            </el-button>
            <el-button type="text" size="small">
              <!-- 入库 -->
              <span class="ope-icon" @click="handleAddClick(item)">
                <i class="iconfont">&#xe65c;</i>
              </span>
            </el-button>
          </div>
        </div>

        <!-- 第二行：分割线 + 两列资源信息 -->
        <div class="table-row second-row">
          <div class="border-top"></div>
          <div class="info-columns">
            <!-- 第一列：起点资源信息 -->
            <div class="info-column">
              <div class="info-item">
                <span class="info-label info-header">
                  起点资源
                  <span
                    v-if="
                      item.lldpState === LLDP_STATE.ADD_DEVICE &&
                      item._data.fromId < 0
                    "
                    class="new-device"
                    >(新设备)</span
                  >
                </span>
                <!-- <span class="info-value">{{ item.startResource }}</span> -->
              </div>
              <div class="info-item">
                <span class="info-label">IP地址：</span>
                <span class="info-value">{{ item.startIp }}</span>
              </div>
              <div v-if="infoMode === 'full'" class="info-item">
                <span class="info-label">型号：</span>
                <span class="info-value">{{ item.startModel }}</span>
              </div>
              <div v-if="infoMode === 'full'" class="info-item">
                <span class="info-label">MAC地址：</span>
                <span class="info-value">{{ item.startMac }}</span>
              </div>
              <template v-if="item.lldpState === LLDP_STATE.CHANGE_LINK">
                <div class="info-item">
                  <span class="info-label">原端口：</span>
                  <span class="info-value">{{ item.startOldPort }}</span>
                </div>
                <div class="info-item">
                  <span class="info-label">新端口：</span>
                  <span class="info-value">{{ item.startNewPort }}</span>
                </div>
              </template>
              <template v-else>
                <div class="info-item">
                  <span class="info-label">端口：</span>
                  <span class="info-value">{{ item.startNewPort }}</span>
                </div>
              </template>
            </div>

            <!-- 第二列：终点资源信息 -->
            <div class="info-column">
              <div class="info-item">
                <span class="info-label info-header">
                  终点资源
                  <span
                    v-if="
                      item.lldpState === LLDP_STATE.ADD_DEVICE &&
                      item._data.toId < 0
                    "
                    class="new-device"
                  >
                    (新设备)
                  </span>
                </span>
                <!-- <span class="info-value">{{ item.endResource }}</span> -->
              </div>
              <div class="info-item">
                <span class="info-label">IP地址：</span>
                <span class="info-value">{{ item.endIp }}</span>
              </div>
              <div v-if="infoMode === 'full'" class="info-item">
                <span class="info-label">型号：</span>
                <span class="info-value">{{ item.endModel }}</span>
              </div>
              <div v-if="infoMode === 'full'" class="info-item">
                <span class="info-label">MAC地址：</span>
                <span class="info-value">{{ item.endMac }}</span>
              </div>
              <template v-if="item.lldpState === LLDP_STATE.CHANGE_LINK">
                <div class="info-item">
                  <span class="info-label">原端口：</span>
                  <span class="info-value">{{ item.endOldPort }}</span>
                </div>
                <div class="info-item">
                  <span class="info-label">新端口：</span>
                  <span class="info-value">{{ item.endNewPort }}</span>
                </div>
              </template>
              <template v-else>
                <div class="info-item">
                  <span class="info-label">端口：</span>
                  <span class="info-value">{{ item.endNewPort }}</span>
                </div>
              </template>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script src="./index.js"></script>

<style scoped>
.drawer-list-container {
  padding: 10px;
}

.custom-table {
  width: 100%;
}

.table-item {
  background-color: #f7f8f8;
  margin-bottom: 10px;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  overflow: hidden;
}

.table-row {
  display: flex;
  align-items: center;
  padding: 4px 8px;
}

.first-row {
  justify-content: space-between;
}

.left-content {
  display: flex;
  align-items: center;
  .device-add,
  .link-add,
  .link-change {
    margin-right: 10px;
    color: var(--basic-bg-color);
    width: 60px;
    height: 20px;
    border-radius: 2px;
  }
  .device-add {
    background-color: #2d9f99;
  }
  .link-add {
    background-color: #3e80d2;
  }
  .link-change {
    background-color: #5f6c86;
  }
}

.left-content .el-checkbox {
  margin-right: 10px;
}

.right-content {
  display: flex;
  align-items: center;
}

.right-content .el-button {
  margin-left: 10px;
  padding: 2px 0;
  .ope-icon {
    .iconfont {
      font-size: 18px;
    }
  }
}

.second-row {
  flex-direction: column;
  align-items: stretch;
  padding: 0;
}

.border-top {
  border-top: 1px solid #e4e7ed;
  margin: 0 12px;
}

.info-columns {
  display: flex;
  padding: 12px;
}

.info-column {
  flex: 1;
}

.info-column:first-child {
  margin-right: 20px;
}

.info-item {
  display: flex;
  margin-bottom: 8px;
}

.info-item:last-child {
  margin-bottom: 0;
}

.info-label {
  width: 80px;
  font-weight: 500;
  color: #606266;
  font-weight: bold;
  &.info-header {
    width: 100%;
    .new-device {
      color: #2d9f99;
    }
  }
}

.info-value {
  width: 130px;
  color: #303133;
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
}
.drawer-list-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.header-item {
  margin-bottom: 10px;
  .header-checkbox {
    margin-right: 10px;
  }
}
</style>
