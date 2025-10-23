<template>
  <div
    class="select-resource"
    v-hite-loading-progress="testingCfg.loading"
    :element-progress-loading-text="testingCfg.text"
    :element-progress-loading-attrs="JSON.stringify(testingCfg.progress)"
    :element-progress-loading-text-dot="testingCfg.textDot"
  >
    <div class="btn-container">
      <hite-button @click="openResourceDialog">选择</hite-button>
      <hite-button @click="batchDel">删除</hite-button>
      <hite-button :loading="testing" @click="handleTest">测试</hite-button>
    </div>
    <div class="table-container">
      <hite-static-table
        ref="table"
        :value="data.resourceList"
        :config="tableConfig"
        @selectionChange="selectResourceChange"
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
          <span v-if="data.column.name === '_selectedCredential'">
            <hite-cell-tooltip :value="getSelectedCredentialVal({ data })" />
          </span>
          <span v-if="data.column.name === '_hasBackupTask'">
            <span :class="getStatusColor(data.row._hasBackupTask)">{{
              data.row._hasBackupTask ? "有" : "无"
            }}</span>
          </span>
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
    <div class="next-btns">
      <hite-button @click="next">下一步</hite-button>
    </div>

    <select-resource-dialog
      v-if="resourceDialog.show"
      :visible="resourceDialog.show"
      :selectedIds="selectedResIds"
      :selectedMetaClass="selectedMetaClass"
      @confirm="confirmSelect"
      @close="closeSelect"
    />

    <credential-dialog
      v-if="credentialDialog.visible"
      :visible.sync="credentialDialog.visible"
      :resourceId="credentialDialog.resourceId"
      :metaClass="credentialDialog.metaClass"
      :ip="credentialDialog.ip"
      :credentialsSwitch="credentialsSwitch"
      checkbox-visible
      is-auto-check
      :close-on-confirm="false"
      @confirm="confirmCredential"
      @close="closeCredentialDialog"
    ></credential-dialog>
  </div>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
.select-resource {
  .btn-container {
    padding: 0 16px;
    margin-top: 8px;
    ::v-deep {
      .el-button {
        height: 32px;
      }
    }
  }
  .table-container {
    height: 530px;
    padding: 0 16px;
    margin-top: 8px;
  }
  .next-btns {
    margin-top: 8px;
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
