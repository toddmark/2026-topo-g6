<template>
  <div class="subnet-c-list">
    <hite-main-table
      v-model="tableConfig"
      ref="table"
      :page="page"
      @load="loadPage"
    >
      <template #headers>
        <hite-button
          class="ip-allocation"
          key="ipAllocation"
          @click="batchAllocate"
          >IP分配
        </hite-button>
        <el-dropdown
          class="dropdown-btn"
          key="bindingSwitch"
          placement="bottom-start"
          @command="handleBindingSwitchCommand"
        >
          <el-button type="primary">
            绑定<i class="el-icon-arrow-down el-icon--right"></i>
          </el-button>
          <el-dropdown-menu slot="dropdown">
            <el-dropdown-item command="batchBind">新增绑定</el-dropdown-item>
            <el-dropdown-item command="batchUnbind">解除绑定</el-dropdown-item>
          </el-dropdown-menu>
        </el-dropdown>
        <el-dropdown
          class="dropdown-btn"
          key="accessSwitch"
          placement="bottom-start"
          @command="handleAccessSwitchCommand"
        >
          <el-button type="primary">
            准入<i class="el-icon-arrow-down el-icon--right"></i>
          </el-button>
          <el-dropdown-menu slot="dropdown">
            <el-dropdown-item command="batchAccess">新增准入</el-dropdown-item>
            <el-dropdown-item command="batchNonAccess"
              >解除准入</el-dropdown-item
            >
          </el-dropdown-menu>
        </el-dropdown>
        <span class="scan-tip-container">
          <scan-btn v-if="node" :node="node" @start="start"></scan-btn>
        </span>
      </template>
      <template #headers-right>
        <el-button
          class="icon-button"
          key="switchMacDisplay"
          title="切换MAC地址"
          @click="switchMacDisplay"
          ><i class="iconfont">&#xe710;</i></el-button
        >
        <el-button
          class="icon-button"
          key="exportResource"
          title="导出"
          :loading="exportResourceLoading"
          @click="exportResource"
          ><i v-if="!exportResourceLoading" class="iconfont"
            >&#xe6fb;</i
          ></el-button
        >
        <el-button
          class="icon-button"
          key="importResInfo"
          title="更新资产信息"
          :loading="importResInfoLoading"
          @click="openImportResInfoDialog"
          ><i v-if="!importResInfoLoading" class="iconfont"
            >&#xe704;</i
          ></el-button
        >
      </template>
      <template v-slot:row="data">
        <template v-if="data.column.name == 'ipStatus'">
          <template v-if="data.row.ipStatus">
            <div
              class="ip-status-cell"
              :class="getStatusCls(data.row.ipStatus)"
              @click="() => openMonitorStatusDialog({ data: data.row })"
            >
              <hite-enum
                :value="data.row.ipStatus"
                enum="ip_monitor_status"
              ></hite-enum>
            </div>
          </template>
          <template v-else>-</template>
        </template>
        <template v-else-if="data.column.name == 'ipAccess'">
          <div class="tags-container">
            <ip-access-tag
              v-if="data.row.ipAccess"
              key="accessTag"
              :data="data.row"
            />
          </div>
        </template>
        <template v-else-if="data.column.name == 'ipBinding'">
          <div class="tags-container">
            <ip-binding-tag
              v-if="data.row.ipBinding"
              key="bindingTag"
              :data="data.row"
            />
          </div>
        </template>
        <template v-if="data.column.name == 'mac'">
          <hite-cell-tooltip :value="getDisplayMac({ row: data.row })" />
        </template>
        <template v-if="data.column.name == 'resourceLabel'">
          <hite-cell-tooltip
            :value="data.row.resourceLabel"
            :is-link="isResourceLabelLink({ data })"
            @click="() => handleResourceLabelClick(data)"
          />
        </template>
      </template>
    </hite-main-table>
    <import-res-info-dialog
      v-if="importResInfoDialogConfig.visible"
      :visible="importResInfoDialogConfig.visible"
      :model="currentSearchModel"
      :subnet="subnet"
      :total="tableConfig.total"
      @close="closeImportResInfoDialog"
    ></import-res-info-dialog>

    <ip-allocate-dialog
      v-if="ipAllocateDialogConfig.visible"
      :visible="ipAllocateDialogConfig.visible"
      :list="ipAllocateDialogConfig.list"
      @close="closeIpAllocateDialog"
    ></ip-allocate-dialog>

    <monitor-status-dialog
      v-if="monitorStatusDialogCfg.visible"
      :visible="monitorStatusDialogCfg.visible"
      :ip="monitorStatusDialogCfg.ip"
      :title="`${monitorStatusDialogCfg.ip} 最近状态`"
      :defaultSource="SOURCE_IP"
      @close="closeMonitorStatusDialog"
    />

    <hite-dialog
      class="common-dialog ip-management-history-dialog"
      :visible.sync="ipHistoryDialog.visible"
      :title="ipHistoryDialog.form.ip + '变更记录'"
      width="1000px"
      height="80%"
      top="7vh"
      :show-close="true"
      @close="historyDialogClose"
    >
      <div class="dialog-wrapper" v-loading="ipHistoryDialog.loading">
        <hite-main-table
          v-if="ipHistoryDialog.visible"
          ref="ipHistoryTable"
          v-model="ipHistoryDialog.tableConfig"
          :page="ipHistoryDialog.page"
          @load="queryHistoryList"
        >
          <template v-slot:row="data">
            <template v-if="data.column.name == 'status'">
              <div
                :class="
                  data.row.status === 'normal' ? 'green-column' : 'red-column'
                "
              >
                <hite-enum
                  :value="data.row.status"
                  :enum="'ip_manager_status'"
                ></hite-enum>
              </div>
            </template>
          </template>
        </hite-main-table>
      </div>
    </hite-dialog>

    <hite-dialog
      class="common-dialog location-dialog"
      :visible.sync="locationDialog.visible"
      title="定位"
      width="80%"
      top="7vh"
      :show-close="true"
      @close="locationDialogClose"
    >
      <div class="dialog-wrapper" v-loading="locationDialog.loading">
        <TopoBox
          v-if="locationDialog.visible && !locationDialog.loading"
          ref="topoBox"
          :data="locationDialog.topoData"
          :layoutMap="locationDialog.layoutMap"
          :initParams="locationDialog.initParams"
          @afterFirstLayout="afterLocationFirstLayout"
        />
      </div>
    </hite-dialog>
  </div>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
.subnet-c-list {
  padding: 8px 8px 0;
  height: 100%;
}

.tips {
  margin-right: 8px;
}

.manual-scan {
  color: var(--left-menu-item-active-color);
  display: inline-block;
  padding: 0;
  height: 19px !important;
  line-height: 19px;
  float: none !important;
}

.import-btn {
  float: left;
  margin-left: 4px;
}

.ip-allocation {
  margin-left: 4px;
}

.unknown-column {
  color: #979797;
}

.dialog-wrapper {
  padding: 16px 24px 12px;

  .hite-form .el-form-item {
    margin-bottom: 8px;
    padding-right: 36px !important;
  }
}

.main-table-container {
  ::v-deep {
    .el-radio-button .el-radio-button__inner {
      padding: 0 8px;
    }

    .table-content {
      border-bottom: none;
    }

    .btn-group {
      .input-with-select {
        width: 200px;
      }
    }

    .scan-progress {
      float: left;
      margin-left: 4px;
      margin-top: 10px;
    }
  }
}

.ip-online-column {
  color: var(--ip-online-font-color) !important;
}

.ip-offline-column {
  color: var(--ip-offline-font-color) !important;
}

.ip-unknown-column {
  color: var(--ip-unknown-font-color) !important;
}

.location-dialog {
  ::v-deep {
    .el-dialog {
      height: 86vh;
      display: flex;
      flex-direction: column;

      .el-dialog__header {
        min-height: 36px;
      }

      .el-dialog__body {
        flex: 1;

        .dialog-wrapper {
          height: 100%;
          padding: 0;
        }
      }
    }
  }
}

.ip-management-history-dialog {
  ::v-deep {
    .el-dialog {
      .el-dialog__body {
        border-bottom-left-radius: 8px;
        border-bottom-right-radius: 8px;
        overflow: hidden;
      }
    }
  }
}

.ip-status-cell {
  cursor: pointer;
  text-decoration: underline;
}

.dropdown-btn {
  .el-button {
    min-width: 72px;
  }
}

.tags-container {
  display: flex;
  justify-content: center;
}
</style>
