<template>
  <div class="config-send-container container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table
          ref="table"
          v-model="tableConfig"
          :page="page"
          @load="queryList"
        >
          <template #headers>
            <hite-button
              v-permission="['config:distribute:script']"
              key="scriptSend"
              @click="openDistributeScriptDialog"
              >脚本下发</hite-button
            >
            <hite-button
              v-permission="['config:distribute:restore']"
              key="configRecover"
              @click="openRestoreDialog"
              >配置恢复</hite-button
            >
            <hite-tip style="float: left; margin-left: 8px">
              必须存在备份任务的资源才可以执行配置恢复
            </hite-tip>
          </template>
          <template slot-scope="scope" slot="row">
            <span v-if="scope.column.name === 'label'">
              <hite-cell-tooltip
                :value="scope.row.label"
                is-link
                @click="toResourceDetail(scope)"
              />
            </span>
            <span
              v-else-if="scope.column.name === 'config'"
              :title="`查看${scope.column.label}`"
              @click="
                () =>
                  openConfigFileDialog({
                    title: scope.column.label,
                    fileContent: scope.row.config,
                    row: scope.row,
                  })
              "
            >
              <i
                class="iconfont open-dialog-icon"
                style="color: #18afff; font-size: 16px"
                >&#xe6cf;</i
              >
            </span>
            <span v-else-if="scope.column.name === 'beforeStartup'">
              <span
                v-if="scope.column.name === 'beforeStartup'"
                :title="`查看${scope.column.label}`"
                @click="
                  () =>
                    openConfigFileDialog({
                      title: scope.column.label,
                      fileContent: scope.row.beforeStartup,
                      row: scope.row,
                    })
                "
              >
                <i
                  class="iconfont open-dialog-icon"
                  style="color: #18afff; font-size: 16px"
                  >&#xe6cf;</i
                >
              </span>
            </span>
            <span v-else-if="scope.column.name === 'beforeRunning'">
              <span
                v-if="scope.column.name === 'beforeRunning'"
                :title="`查看${scope.column.label}`"
                @click="
                  () =>
                    openConfigFileDialog({
                      title: scope.column.label,
                      fileContent: scope.row.beforeRunning,
                      row: scope.row,
                    })
                "
              >
                <i
                  class="iconfont open-dialog-icon"
                  style="color: #18afff; font-size: 16px"
                  >&#xe6cf;</i
                >
              </span>
            </span>
            <span
              v-else-if="scope.column.name === 'afterRunning'"
              :title="`查看${scope.column.label}`"
              @click="
                () =>
                  openConfigFileDialog({
                    title: scope.column.label,
                    fileContent: scope.row.afterRunning,
                    row: scope.row,
                  })
              "
            >
              <i
                class="iconfont open-dialog-icon"
                style="color: #18afff; font-size: 16px"
                >&#xe6cf;</i
              >
            </span>
          </template>
        </hite-main-table>
      </div>
    </div>
    <hite-beeper
      type="websocket"
      topics="config_distribute_change"
      @beep="refreshData"
    ></hite-beeper>
    <config-file-dialog
      v-if="configFileDialog.visible"
      :dialog="configFileDialog"
      @close="closeConfigFileDialog"
    ></config-file-dialog>
    <distribute-script-dialog
      v-if="distributeScriptDialog.visible"
      :dialog="distributeScriptDialog"
      @close="closeDistributeScriptDialog"
    ></distribute-script-dialog>
    <restore-dialog
      v-if="restoreDialog.visible"
      :dialog="restoreDialog"
      @close="closeRestoreDialog"
    ></restore-dialog>
    <MonacoDiffShot
      v-if="ifShowDiffShot"
      ref="monacoDiffShot"
      :sourceContent="shotData.leftInfo.content"
      :targetContent="shotData.rightInfo.content"
      :sourceTitle="shotData.leftInfo.label"
      :targetTitle="shotData.rightInfo.label"
      :fileName="shotData.fileName"
      @expored="diffShotExpored"
    />
  </div>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
.config-send-container {
  .ellipsis-cell {
    display: inline-block;
    white-space: nowrap;
    width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .open-dialog-icon {
    cursor: pointer;
  }
}
</style>
