<template>
  <div class="container">
    <div class="config-list">
      <div class="btns">
        <hite-button key="back" @click="goback">返回</hite-button>
        <hite-button @click="compareConfig">配置对比</hite-button>
        <hite-button @click="exportConfig">导出配置</hite-button>
        <hite-button permission="configBackup:resource:del" @click="batchDel"
          >删除备份</hite-button
        >
      </div>
      <div class="table" ref="tableContainer">
        <hite-static-table
          v-if="tableLoaded"
          ref="table"
          :value="data"
          :config="tableConfig"
          highlight-current-row
          @current-change="handleCurrentChange"
        />
      </div>
    </div>
    <div class="config-file">
      <MonacoEditor :text="selectedItem.content" />
    </div>
    <hite-beeper
      type="websocket"
      topics="config_backup_record_change"
      @beep="refresh"
    ></hite-beeper>
  </div>
</template>
<script src="./historyBackup.js"></script>
<style lang="scss" scoped>
.container {
  display: flex;
  overflow: auto;
  .config-list {
    width: 540px;
    padding: 8px;
    display: flex;
    flex-direction: column;
    .btns {
      ::v-deep {
        .el-button {
          height: 32px;
          float: left;
        }
      }
    }
    .table {
      flex: 1;
      margin-top: 8px;
    }
  }
  .config-file {
    flex: 1;
    padding: 8px;
    border-left: 1px solid var(--basic-border-color);
    overflow: hidden;
    min-width: 500px;
  }
}
</style>
