<template>
  <div
    class="distribute-script"
    v-hite-loading-progress="batchCfg.loading"
    :element-progress-loading-text="batchCfg.text"
    :element-progress-loading-attrs="JSON.stringify(batchCfg.progress)"
    :element-progress-loading-text-dot="batchCfg.textDot"
  >
    <div class="content">
      <div class="table-container">
        <hite-static-table
          ref="table"
          :value="data.resourceList"
          :config="tableConfig"
        >
          <template v-slot:row="data">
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
            <span v-if="data.column.name === '_backupStatus'">
              <template
                v-if="
                  ['success', 'fail', 'waiting'].includes(
                    data.row._backupStatus
                  )
                "
              >
                <span :class="getStateColor(data.row._backupStatus)">{{
                  backupStatusTrans[data.row._backupStatus]
                }}</span>
              </template>
              <template v-else>
                <span class="column-placeholder">--</span>
              </template>
            </span>
            <span v-if="data.column.name === '_sendStatus'">
              <template
                v-if="
                  ['success', 'fail', 'waiting'].includes(data.row._sendStatus)
                "
              >
                <span :class="getStateColor(data.row._sendStatus)">{{
                  sendStatusTrans[data.row._sendStatus]
                }}</span>
              </template>
              <template v-else>
                <span class="column-placeholder">--</span>
              </template>
            </span>
          </template>
        </hite-static-table>
      </div>
      <div class="script-container">
        <MonacoEditor :text="data.script"></MonacoEditor>
      </div>
    </div>
    <div class="next-btns">
      <hite-button :loading="executing" @click="prev">上一步</hite-button>
      <hite-button :loading="executing" @click="next">下一步</hite-button>
    </div>
  </div>
</template>

<script src="./index.js"></script>
<style lang="scss" scoped>
.distribute-script {
  .content {
    display: flex;
    border-top: 1px solid var(--basic-border-color);
    height: 530px;
    .table-container {
      margin: 12px 16px;
      flex: 1;
    }
    .script-container {
      padding: 12px 16px;
      border-left: 1px solid var(--basic-border-color);
      min-width: 500px;
      position: relative;
      ::v-deep {
        .monaco-editor {
          background: #f6f6f6;
        }
      }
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
