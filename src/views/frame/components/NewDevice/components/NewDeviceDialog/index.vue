<template>
  <div>
    <hite-dialog
      class="common-dialog"
      title="新设备发现"
      :visible="visible"
      top="5vh"
      width="1275px"
      height="80%"
      @close="close"
    >
      <div
        v-hite-loading-progress="delProgressingCfg.loading"
        :element-progress-loading-text="delProgressingCfg.text"
        :element-progress-loading-attrs="
          JSON.stringify(delProgressingCfg.progress)
        "
        :element-progress-loading-text-dot="delProgressingCfg.textDot"
        element-progress-loading-border="true"
      >
        <div
          class="dialog-container"
          v-loading="progressingCfg.loading"
          :element-loading-text="progressingCfg.text"
        >
          <div class="content-wrapper" v-loading="loading">
            <el-tabs
              v-model="selectedTab"
              type="card"
              @tab-click="handleTabClick"
            >
              <el-tab-pane label="设备列表" name="deviceList">
                <div class="dialog-table-wrapper">
                  <hite-main-table
                    ref="newDeviceTable"
                    :config="tableConfig"
                    :page="page"
                    :immediate="false"
                    @load="loadPage"
                  >
                    <template #headers>
                      <hite-button key="add" @click="batchAdd">入库</hite-button>
                      <hite-button key="del" @click="batchDel">删除</hite-button>
                      <hite-button key="ignore" @click="batchIgnore">忽略</hite-button>
                    </template>
                    <template v-slot:row="data">
                      <alarm-label
                        v-if="data.column.name === 'level'"
                        :value="data.row.level"
                      />
                      <hite-checkbox
                        v-if="data.column.name == 'manualRecover'"
                        v-model="data.row.manualRecover"
                        disabled
                      ></hite-checkbox>
                      <template v-if="data.column.name == 'indicator'">
                        <span v-if="data.row.indicator">
                          {{ data.row.indicator.label }}
                        </span>
                      </template>
                    </template>
                  </hite-main-table>
                </div>
              </el-tab-pane>
              <el-tab-pane label="入库日志" name="importedLog" lazy>
                <div class="imported-log-wrapper">
                  <imported-log ref="importedLog" @setLoading="setLoading" />
                </div>
              </el-tab-pane>
            </el-tabs>
          </div>
        </div>
      </div>
      <div
        slot="footer"
        class="dialog-footer"
        v-loading="loading"
        element-loading-text=" "
        element-loading-spinner=" "
      >
        <hite-button @click="close">关闭</hite-button>
      </div>
    </hite-dialog>

    <SelectTopoDialog
      v-if="selectTopoDialogCfg.visible"
      :visible="selectTopoDialogCfg.visible"
      :selection="selectTopoDialogCfg.selection"
      @close="closeSelectTopoDialog"
      @confirm="addDevice"
    ></SelectTopoDialog>

    <ImportFailedDialog
      v-if="importFailedDialogCfg.visible"
      :visible="importFailedDialogCfg.visible"
      :list="importFailedDialogCfg.list"
      @close="closeImportFailedDialog"
    ></ImportFailedDialog>

    <hite-beeper
      type="websocket"
      topics="new_discovery_count"
      @beep="refreshPage"
    ></hite-beeper>
  </div>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
::v-deep {
  .el-tabs.el-tabs--top .el-tabs__header {
    margin-bottom: 0;
  }
  .el-tabs {
    &.el-tabs--top.el-tabs--card > .el-tabs__header .el-tabs__item {
      min-width: 80px;
    }
  }
  .main-table-container .btn-group {
    margin-bottom: 4px;
  }

  .left-side {
    .leftsideBody {
      height: 100%;
      background: var(--basic-bg-color);
      opacity: 1;
      border-right: 1px solid var(--leftside-body-border-color);
      font-size: 14px;
      font-weight: 400;
      color: var(--text-color);
      line-height: 22px;
      padding: 0;
      display: flex;
      flex-direction: column;
      .left-flexible-wrapper {
        flex: 1;
        overflow: auto;
      }
    }
  }
}

.content-wrapper {
  padding: 6px 8px 0;
}

.dialog-table-wrapper {
  margin-top: 4px;
}

.imported-log-wrapper {
  height: 680px;
  border-left: 1px solid var(--basic-border-color);
  border-right: 1px solid var(--basic-border-color);
}
</style>
