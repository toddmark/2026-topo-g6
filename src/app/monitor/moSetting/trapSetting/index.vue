<template>
  <div class="container trapSetting-container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table ref="table" v-model="tableConfig" :page="page" @load="getTrapAlarmList">
          <template #headers>
            <hite-button key="add" permission="monitor:logRule:add" @click="addTrapSetting">新增</hite-button>
            <hite-button key="delete" permission="monitor:logRule:del" @click="batchDelTrapSetting">删除</hite-button>
          </template>
          <template v-slot:row="data">
            <span
              v-if="data.column.name === 'enable'"
              :class="getTramAlarmStatusColor(data.row.enable)"
            >
              {{ data.row.enable? '启用': '停用' }}
            </span>
            <hite-enum
              v-if="data.column.name === 'level'"
              :class="__getAlarmLevelColor(data.row.level)"
              :value="data.row.level"
              enum="monitor_detector_level"
            ></hite-enum>
          </template>
        </hite-main-table>
      </div>
    </div>
    <alarm-level-dialog
      v-if="alarmLevelCfg.visible"
      :visible="alarmLevelCfg.visible"
      :data="alarmLevelCfg.data"
      :cfmBtnLoading="alarmLevelCfg.cfmBtnLoading"
      @save="saveAlarmLevel"
      @close="closeEditLevelDialog"
    />
  </div>
</template>

<script src="./index.js">
</script>
