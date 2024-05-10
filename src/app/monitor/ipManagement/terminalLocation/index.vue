<template>
  <div class="container">
    <hite-main-table
      ref="table"
      v-model="tableConfig"
      :page="page"
      @load="queryIpList"
    >
      <template #headers>
        <hite-button
          type="primary"
          @click="addSelectionToWhiteList"
          permission="monitor:terminalLocation:allow"
          >准入授权</hite-button
        >
        <hite-button type="primary" :loading="downloading" @click="download"
          >导出</hite-button
        >
      </template>
      <template v-slot:row="data">
        <template v-if="data.column.name == 'ipStatus'">
          <div
            :class="data.row.ipStatus === '1' ? 'green-column' : 'red-column'"
          >
            <hite-enum
              :value="data.row.ipStatus"
              enum="ip_monitor_status"
            ></hite-enum>
          </div>
        </template>
        <template v-else-if="data.column.name == 'whitelisted'">
          <div :class="data.row.whitelisted ? 'green-column' : 'red-column'">
            {{ data.row.whitelisted ? "是" : "否" }}
          </div>
        </template>
        <template v-if="data.column.name == 'resourceLabel'">
          <a
            v-if="
              data.row.metaClass &&
              !['ipDevice', 'unknownSwitch'].includes(data.row.metaClass)
            "
            @click="
              $toPage({
                name: 'performanceDetail',
                params: { id: data.row.resourceId, meta: data.row.metaClass },
              })
            "
            style="color: #18afff"
          >
            {{ data.row.resourceLabel }}
          </a>
          <span v-else style="color: var(--basic-font-color)">{{
            data.row.resourceLabel || "--"
          }}</span>
        </template>
      </template>
    </hite-main-table>
    <hite-dialog
      class="common-dialog ip-management-history-dialog"
      :visible.sync="ipHistoryDialog.visible"
      title="变更记录"
      width="1000px"
      height="80%"
      top="7vh"
      :show-close="true"
      @close="historyDialogClose"
    >
      <div class="dialog-wrapper" v-loading="ipHistoryDialog.loading">
        <hite-form
          :model="ipHistoryDialog.form"
          label-position="right"
          label-width="21px"
        >
          <hite-row>
            <hite-col :span="15">
              <hite-form-item label="IP" prop="ip" key="ip">
                <hite-input :value="ipHistoryDialog.form.ip" disabled />
              </hite-form-item>
            </hite-col>
          </hite-row>
        </hite-form>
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
    <hite-beeper
      type="websocket"
      topics="ip_scan"
      @beep="refresh"
    ></hite-beeper>
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
::v-deep {
  .el-dialog {
    border-radius: 8px;

    .el-dialog__body {
      border-bottom-left-radius: 8px;
      border-bottom-right-radius: 8px;
    }
  }
}

.container {
  padding: 8px 8px 0;
}

.dialog-wrapper {
  padding: 16px 24px 8px;

  .hite-form .el-form-item {
    margin-bottom: 8px;
    padding-right: 36px !important;
  }

  .main-table-container {
    ::v-deep {
      .el-radio-button .el-radio-button__inner {
        padding: 0 8px;
      }

      .filter-group {
        .el-row {
          margin-top: 0 !important;
        }
      }

      .table-content {
        border-bottom: none;
      }
    }
  }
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
</style>
