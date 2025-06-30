<template>
  <div class="container ipDetect-container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table
          ref="table"
          v-model="tableConfig"
          :page="page"
          @load="loadPage"
        >
          <template #headers>
            <hite-button key="add" @click="openAddDialog">新增 </hite-button>
            <hite-button key="delete" @click="batchDelIpDetect">删除 </hite-button>
          </template>
          <template v-slot:row="data">
            <a
              @click="openReviewScannerDialog(data.row)"
              style="color: #18afff"
              v-if="data.column.name === 'label'"
            >
              {{ data.row.label }}
            </a>
            <hite-enum
              v-if="data.column.name === 'state'"
              :style="'color:' + getStateColor(data.row.state)"
              enum="ip_detect_state"
              v-model="data.row.state"
            />
            <span v-if="data.column.name == 'costTime'">{{
              data.row.costTime != null && data.row.costTime !== ""
                ? __formatDiff(data.row.costTime)
                : ""
            }}</span>
          </template>
        </hite-main-table>
      </div>
    </div>
    <hite-dialog
      :title="addScanDialogTitle"
      :visible.sync="dialogAddScanVisible"
      width="600px"
      @close="closeAddScanDialog"
    >
      <div class="dialog-wrapper add-scan-dialog" v-loading="addScanLoading">
        <hite-form
          :model="addScanForm"
          :rules="addScanRules"
          label-position="right"
          label-width="100px"
          ref="addScanForm"
          class="dialog-form"
        >
          <hite-row>
            <hite-col :span="24">
              <hite-form-item label="名称" prop="label">
                <hite-input
                  v-model="addScanForm.label"
                  placeholder="请输入"
                  maxlength="50"
                  :readonly="mode === 'review'"
                ></hite-input>
              </hite-form-item>
            </hite-col>
          </hite-row>
          <hite-row>
            <hite-form-item label="IP范围" prop="ipRanges">
              <hite-ip-range
                v-model="addScanForm.ipRanges"
                :multiple="true"
                :disabled="mode === 'review'"
              ></hite-ip-range>
            </hite-form-item>
          </hite-row>
          <hite-row>
            <hite-col :span="12">
              <hite-form-item label="PING通断">
                <hite-checkbox
                  v-model="addScanForm.usePing"
                  :disabled="mode === 'review'"
                ></hite-checkbox>
              </hite-form-item>
            </hite-col>
            <hite-col :span="12">
              <hite-form-item label="PING失败跳过">
                <hite-checkbox
                  v-model="addScanForm.skipOnPingFail"
                  :disabled="mode === 'review'"
                ></hite-checkbox>
              </hite-form-item>
            </hite-col>
          </hite-row>
          <hite-row>
            <hite-col :span="24">
              <hite-form-item label="端口" class="item-group">
                <hite-checkbox
                  v-model="addScanForm.useTcpPort"
                  :disabled="mode === 'review'"
                ></hite-checkbox>
                <hite-select
                  v-model="addScanForm.tcpPorts"
                  :options="portOptions"
                  allow-create
                  filterable
                  default-first-option
                  multiple
                  placeholder="请选择"
                  @change="changeTcpPortsOptions"
                  :disabled="mode === 'review'"
                  style="margin-left: 8px"
                ></hite-select>
              </hite-form-item>
            </hite-col>
          </hite-row>
          <hite-row>
            <hite-col :span="24">
              <hite-form-item label="描述" prop="description">
                <hite-input
                  v-model="addScanForm.description"
                  type="textarea"
                  :placeholder="mode === 'review' ? '' : '请输入'"
                  :readonly="mode === 'review'"
                ></hite-input>
              </hite-form-item>
            </hite-col>
          </hite-row>
        </hite-form>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeAddScanDialog">{{
          mode !== "review" ? "取消" : "关闭"
        }}</hite-button>
        <hite-button
          @click="confirmAddScan"
          :loading="addScanLoading"
          v-if="mode !== 'review'"
          >执行</hite-button
        >
      </div>
    </hite-dialog>
    <hite-dialog
      title="扫描结果"
      :visible.sync="dialogScanTableVisible"
      width="700px"
      @close="closeScanTableDialog"
    >
      <div
        class="dialog-wrapper scan-table-dialog"
        v-loading="dialogScanLoading"
      >
        <hite-form
          :model="addScanForm"
          label-position="right"
          label-width="100px"
          ref="scanTableForm"
          class="dialog-form"
        >
          <hite-row>
            <hite-form-item label="扫描进度" class="el-form-item-progress">
              <hite-progress
                :stroke-width="22"
                :percentage="addScanForm.progress || 0"
                :showAnimation="false"
                :format="format"
              ></hite-progress>
            </hite-form-item>
          </hite-row>
        </hite-form>
        <div class="table-section">
          <div class="table-header">
            <hite-button
              @click="downloadScanner({ id: addScanForm.id })"
              :disabled="
                addScanForm.state === 'RUNNING' ||
                addScanForm.state === 'WAITING'
              "
              >导出
            </hite-button>
          </div>
          <hite-static-table
            ref="scanTable"
            :config="scanTableConfig"
            :value="scanPage"
          >
            <template v-slot:row="data">
              <hite-enum
                v-if="data.column.name === 'state'"
                :style="'color:' + getStateColor(data.row.state)"
                enum="ip_detect_state"
                v-model="data.row.state"
              />
              <hite-checkbox
                v-if="data.column.name == 'pingState'"
                v-model="data.row.pingState"
                disabled
              ></hite-checkbox>
              <span v-if="data.column.name === 'openTcpPorts'">{{
                data.row.openTcpPorts
              }}</span>
              <span v-if="data.column.name === 'openUdpPorts'">{{
                data.row.openUdpPorts
              }}</span>
            </template>
          </hite-static-table>
        </div>
      </div>
      <div
        slot="footer"
        class="dialog-footer"
        v-loading="dialogScanLoading"
        element-loading-text=" "
        element-loading-spinner=" "
      >
        <hite-button @click="closeScanTableDialog">关闭</hite-button>
      </div>
      <hite-beeper
        v-if="
          addScanForm.id != null &&
          dialogScanTableVisible &&
          addScanForm.state === 'RUNNING'
        "
        :type="'timer'"
        :timeout="1"
        @beep="refreshCost"
      ></hite-beeper>
      <hite-beeper
        v-if="addScanForm.id != null && dialogScanTableVisible"
        :topics="progressTopic"
        @beep="refreshProgress"
      ></hite-beeper>
      <hite-beeper
        v-if="addScanForm.id != null && dialogScanTableVisible"
        :topics="resultListTopic"
        @beep="refreshResultList"
      ></hite-beeper>
    </hite-dialog>
    <hite-beeper
      v-if="
        addScanForm.id != null &&
        dialogScanTableVisible &&
        (__isEmptyStrOrNull(addScanForm.state) ||
          addScanForm.state === 'WAITING')
      "
      type="timer"
      :timeout="3"
      @beep="refreshScanTableList"
    ></hite-beeper>
    <hite-beeper
      :type="'timer'"
      :timeout="1"
      @beep="refreshRunningListCost"
    ></hite-beeper>
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss">
.ipDetect-container {
}
</style>
<style lang="scss" scoped>
.add-scan-dialog {
  .item-group {
    ::v-deep .el-form-item__content {
      display: flex;
    }
  }

  ::v-deep .el-checkbox {
    height: 32px;
    line-height: 32px;
  }
}

.scan-table-dialog {
  .el-form-item-progress {
    ::v-deep {
      .el-form-item__content {
        height: 32px;
        display: flex;
        align-items: center;
      }

      .hite-progress {
        .el-progress-bar .el-progress-bar__outer {
          line-height: 22px;
          height: 22px !important;
        }

        .el-progress-bar .el-progress-bar__inner {
          height: 100%;
        }

        .el-progress__text {
          line-height: 22px;
        }
      }
    }
  }

  .table-section {
    padding-left: 16px;
    padding-right: 16px;
    padding-bottom: 16px;

    .table-header {
      border: 1px solid var(--basic-border-color);
      border-bottom: 0 none;
      height: 36px;
      padding-left: 8px;
      height: 36px;
      line-height: 36px;
    }
  }
}
</style>
