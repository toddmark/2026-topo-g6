<template>
  <div class="access-table">
    <hite-main-table
      ref="table"
      v-model="tableConfig"
      :page="page"
      @load="loadPage"
    >
      <template #headers>
        <hite-button
          key="add"
          type="primary"
          permission="monitor:accessList:config"
          @click="openAddDialog"
          >新增</hite-button
        >
        <hite-button
          key="delete"
          type="primary"
          permission="monitor:accessList:config"
          @click="batchDel"
          >删除</hite-button
        >
        <hite-button
          key="whiteList"
          type="primary"
          permission="monitor:accessList:config"
          @click="openAllWhiteListDialog"
          >白名单</hite-button
        >
        <hite-button
          key="alarm"
          type="primary"
          permission="monitor:accessList:config"
          @click="openAlarmConfigDialog"
          >告警配置</hite-button
        ></template
      >
      <template v-slot:row="data">
        <template v-if="data.column.name === 'whiteList'">
          <hite-cell-tooltip
            :value="getWhiteListCellText(data)"
          ></hite-cell-tooltip>
        </template>
      </template>
    </hite-main-table>
    <add-access-dialog
      v-if="addAccessDialogConfig.visible"
      :visible="addAccessDialogConfig.visible"
      @close="closeAddDialog"
    />
    <all-white-list-dialog
      v-if="allWhiteListDialogConfig.visible"
      :visible="allWhiteListDialogConfig.visible"
      @refresh="reloadData"
      @close="closeAllWhiteListDialog"
    />
    <single-white-list-dialog
      v-if="singleWhiteListDialogConfig.visible"
      :visible="singleWhiteListDialogConfig.visible"
      :row="singleWhiteListDialogConfig.row"
      @close="closeSingleWhiteListDialog"
    />
    <alarm-config-dialog
      v-if="alarmConfigDialogConfig.visible"
      :visible="alarmConfigDialogConfig.visible"
      @close="closeAlarmConfigDialog"
    />

    <hite-beeper
      type="websocket"
      topics="ip_manager_ip_access"
      @beep="reloadData"
    ></hite-beeper>
  </div>
</template>

<script src="./index.js">
import addAccessDialog from '../addAccessDialog/index.js';
import whiteListDialog from '../allWhiteListDialog/index.js';
</script>

<style lang="scss" scoped>
.access-table {
  padding: 8px;
  height: 100%;
}
</style>
