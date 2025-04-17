<template>
  <div class="container north-interface-container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table
          ref="table"
          v-model="tableConfig"
          :page="page"
          @load="getTableList"
        >
          <template #headers>
            <hite-button v-permission="['sso:northInterface:add']" @click="add">新增</hite-button>
            <hite-button v-permission="['sso:northInterface:del']" @click="batchDel">删除</hite-button>
          </template>
          <template v-slot:row="data">
            <span
              v-if="data.column.name === 'state'"
              :class="getTramAlarmStatusColor(data.row.state)"
            >
              {{ data.row.state ? "启用" : "停用" }}
            </span>
          </template>
        </hite-main-table>
      </div>
    </div>
    <hite-dialog
      class="common-dialog"
      :visible.sync="historyDialog.visible"
      title="发送记录"
      width="1000px"
      height="80%"
      top="7vh"
      :show-close="true"
      @close="closeHistory"
    >
      <div class="dialog-wrapper" v-loading="historyDialog.loading">
        <hite-main-table
          v-if="historyDialog.visible"
          ref="historyTable"
          v-model="historyDialog.tableConfig"
          :page="historyDialog.page"
          @load="queryHistoryList"
        >
          <template #headers>
            <hite-button v-permission="['sso:northInterface:del']" @click="batchDelHistory">删除</hite-button>
          </template>
          <template v-slot:row="data">
            <span v-if="data.column.name == 'duration'">{{
              data.row.duration ? `${data.row.duration}毫秒` : ""
            }}</span>
            <span v-if="data.column.name === 'content'">
              {{ historyDialog.methodMap.get(data.row.content).label }}
            </span>
            <span
              v-if="data.column.name === 'state'"
              :class="getHistoryStateColor(data.row.state)"
            >
              {{
                data.row.state === "1"
                  ? "成功"
                  : data.row.state === "0"
                  ? "失败"
                  : ""
              }}
            </span>
          </template>
        </hite-main-table>
      </div>
    </hite-dialog>
    <hite-beeper
      type="websocket"
      topics="pipeline_outbound_change"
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

.dialog-wrapper {
  padding: 16px 24px 8px;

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
</style>
