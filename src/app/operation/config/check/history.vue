<template>
  <div class="container">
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
              permission="configBackupHistory:resource:del"
              @click="batchDel"
              >删除</hite-button
            >
          </template>
          <template slot-scope="scope" slot="row">
            <span
              v-if="scope.column.name === 'monitorState'"
              :class="getMonitorStateColor(scope.row.monitorState)"
            >
              {{ scope.row.monitorState ? "是" : "否" }}
            </span>
            <span v-if="scope.column.name == 'resourceLabel'">
              <a
                v-if="__isNotEmpty(scope.row.resourceLabel)"
                style="color: #18afff"
                @click="() => handleResourceClick(scope)"
              >
                {{ scope.row.resourceLabel }}
              </a>
              <span v-else>--</span>
            </span>
          </template>
        </hite-main-table>
        <hite-beeper
          type="websocket"
          topics="config_backup_history_change"
          @beep="refreshData"
        ></hite-beeper>
      </div>
    </div>
  </div>
</template>
<script src="./history.js"></script>
<style lang="scss" scoped></style>
