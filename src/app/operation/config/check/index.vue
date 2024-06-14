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
              permission="configBackup:resource:edit"
              @click="configChangeMonitoring"
              >配置变更监测</hite-button
            >
            <hite-button
              permission="configBackup:resource:del"
              @click="batchDel"
              >删除</hite-button
            >
          </template>
          <template slot-scope="scope" slot="row">
            <span :class="getEnableStatusColor(scope.row.monitorState)">
              {{ scope.row.monitorState ? "是" : "否" }}
            </span>
          </template>
        </hite-main-table>
        <hite-beeper
          type="websocket"
          topics="config_backup_resource_change"
          @beep="refreshData"
        ></hite-beeper>
      </div>
    </div>
  </div>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped></style>
