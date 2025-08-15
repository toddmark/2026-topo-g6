<template>
  <div class="container reportRule-container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table
          ref="table"
          v-model="tableConfig"
          :page="page"
          @load="getTaskList"
        >
          <template #headers>
            <hite-button key="add" permission="configBackup:rule:add" @click="add"
              >新增</hite-button
            >
            <hite-button key="delete" permission="configBackup:rule:del" @click="batchDel"
              >删除</hite-button
            >
          </template>
          <template v-slot:row="data">
            <span v-if="data.column.name === 'cycle'">
              {{ translateCycle(data.row) }}
            </span>
            <span
              v-if="data.column.name === 'enable'"
              :class="getEnableStatusColor(data.row.enable)"
            >
              {{ data.row.enable ? "启用" : "停用" }}
            </span>

            <span
              v-if="data.column.name === 'status'"
              :class="getStatusColor(data.row.status)"
            >
              {{ translateStatus(data.row.status) }}
            </span>
          </template>
        </hite-main-table>
      </div>
    </div>
    <exec-dialog
      v-if="execDialog.visible"
      :dialog="execDialog"
      @close="closeExecDialog"
      @exec-rule-success="execRuleSuccess"
      @stop-rule-success="stopRuleSuccess"
      @refresh="refresh"
      @fetch-result="fetchResult"
      @exec-completed="execCompleted"
    />
    <hite-beeper
      type="websocket"
      topics="config_backup_rule_change"
      @beep="refresh"
    ></hite-beeper>
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss">
.reportRule-container {
  .node-btns {
    font-size: 16px;
    .btn-icon {
      padding: 3px 3px;
    }
  }
}
</style>
