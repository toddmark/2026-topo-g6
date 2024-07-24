<template>
  <div class="validate-config">
    <div class="content">
      <div class="table-container">
        <hite-static-table
          ref="table"
          :value="data.resourceList"
          :config="tableConfig"
        >
          <template v-slot:row="data">
            <hite-enum
              v-if="data.column.name === 'monitorState'"
              :class="getMonitorStateColor(data.row.monitorState)"
              :value="data.row.monitorState"
              :enum="data.column.parameters.enum"
            ></hite-enum>
            <hite-enum
              v-if="data.column.name === 'workingState'"
              :class="getWorkingStateColor(data.row.workingState)"
              :value="data.row.workingState"
              :enum="data.column.parameters.enum"
            ></hite-enum>
            <span v-if="data.column.name === 'channelSuccess'">
              <template v-if="__isNotEmpty(data.row.channelSuccess)">
                <span :class="getStatusColor(data.row.channelSuccess)">{{
                  data.row.channelSuccess ? "正常" : "失败"
                }}</span>
              </template>
              <template v-else>
                <span class="column-placeholder">--</span>
              </template>
            </span>
          </template>
        </hite-static-table>
      </div>
    </div>
    <div class="next-btns">
      <hite-button @click="prev">上一步</hite-button>
      <hite-button :disabled="this.data.resourceList.length === 0" @click="next"
        >下一步</hite-button
      >
    </div>
    <upload-dialog
      v-if="uploadDialogConfig.visible"
      :dialog="uploadDialogConfig"
      @confirm="confirmUploadDialog"
      @close="closeUploadDialog"
    />
    <config-file-dialog
      v-if="configFileDialog.visible"
      :dialog="configFileDialog"
      @close="closeConfigFileDialog"
    ></config-file-dialog>
    <backup-dialog
      v-if="backupDialogConfig.visible"
      :dialog="backupDialogConfig"
      @confirm="confirmBackupDialog"
      @close="closeBackupDialog"
    ></backup-dialog>
  </div>
</template>

<script src="./index.js"></script>
<style lang="scss" scoped>
.validate-config {
  .content {
    display: flex;
    border-top: 1px solid var(--basic-border-color);
    height: 530px;
    .table-container {
      margin: 12px 16px;
      flex: 1;
    }
  }

  .next-btns {
    border-top: 1px solid var(--basic-border-color);
    padding: 3px 16px;
    display: flex;
    justify-content: flex-end;
    ::v-deep {
      .el-button {
        height: 30px;
      }
    }
  }
}
</style>
