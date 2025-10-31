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
          >新增绑定</hite-button
        >
        <hite-button
          key="remove"
          type="primary"
          permission="monitor:accessList:config"
          @click="batchRemove"
          >解除绑定</hite-button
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
        <template v-if="data.column.name == 'ipStatus'">
          <div :class="getOnlineStatusClassName(data.row.ipStatus)">
            <hite-enum
              :value="data.row.ipStatus"
              enum="ip_monitor_status"
            ></hite-enum>
          </div>
        </template>
        <template v-if="data.column.name == 'resourceLabel'">
          <a
            v-if="
              data.row.metaClass &&
              !['ipDevice', 'unknownSwitch'].includes(data.row.metaClass)
            "
            @click="
              $toPage({
                name: 'performanceDetail',
                params: { id: data.row.resourceId, meta: data.row.metaClass },
              })
            "
            style="color: #18afff; white-space: nowrap"
          >
            {{ data.row.resourceLabel }}
          </a>
          <span v-else style="color: var(--basic-font-color)">{{
            data.row.resourceLabel || "--"
          }}</span>
        </template>
      </template>
    </hite-main-table>

    <add-binding-dialog
      v-if="addBindingDialogConfig.visible"
      :visible="addBindingDialogConfig.visible"
      @close="closeAddDialog"
    />
    <alarm-config-dialog
      v-if="alarmConfigDialogConfig.visible"
      :visible="alarmConfigDialogConfig.visible"
      @close="closeAlarmConfigDialog"
    />
  </div>
</template>

<script src="./index.js">
import addAccessDialog from '../addAccessDialog/index.js';
</script>

<style lang="scss" scoped>
.access-table {
  padding: 8px;
  height: 100%;
}
</style>
