<template>
  <div class="container trapSetting-container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table ref="table" v-model="tableConfig" :page="page" @load="getTrapAlarmList">
          <template #headers>
            <hite-button permission="monitor:logRule:add" @click="addTrapSetting">新增</hite-button>
            <hite-button permission="monitor:logRule:del" @click="batchDelTrapSetting">删除</hite-button>
            <hite-button  permission="monitor:logRule:edit" @click="settingTrap">设置</hite-button>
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
    <hite-dialog title="设置" :visible.sync="dialogSettingTrapVisible" width="400px" @close="closeSettingTrapDialog">
      <div class="dialog-wrapper" v-loading="settingTrapFormLoading">
        <hite-form :model="settingTrapForm" :rules="settingTrapRules" label-position="left" label-width="128px"
          ref="settingTrapForm" class="dialog-form">
          <hite-row>
            <hite-form-item label="trap告警保存时间" prop="trap_alarm_validity">
              <hite-select v-model="settingTrapForm.trap_alarm_validity" enum="monitor_trap_validity"></hite-select>
            </hite-form-item>
            <hite-form-item label="trap信息保存时间" prop="trap_validity">
              <hite-select v-model="settingTrapForm.trap_validity" enum="monitor_trap_validity"></hite-select>
            </hite-form-item>
          </hite-row>
        </hite-form>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeSettingTrapDialog">取消</hite-button>
        <hite-button @click="confirmSettingTrap">保存</hite-button>
      </div>
    </hite-dialog>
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
