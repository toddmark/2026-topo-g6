<template>
  <div class="container alarmRule-container">
    <left-right-template :leftWidth="230" height="100%">
      <div class="leftsideBody" slot="leftside">
        <resource-count-tree
          :nodeClick="getResourceMetrics"
          ref="resourceTree"
          v-if="!firstCreated"
          @getFirstAbstractionNode="getFirstAbstractionNode"
        />
      </div>
      <div class="rightsideBody" slot="rightside">
        <div class="right-flexible-wrapper">
          <hite-main-table ref="table" v-model="tableConfig" :config="config" :page="page" @load="getAlarmRuleList">
            <template #headers>
              <hite-button key="add" @click="addAlarmRule" permission="monitor:alarmRule:add">新增</hite-button>
              <hite-button key="delete" @click="batchDelAlarmRule" permission="monitor:alarmRule:del">删除</hite-button>
              <hite-button key="batchEnable" @click="batchEnable" permission="monitor:alarmRule:enable">批量启用</hite-button>
              <hite-button key="batchDisable" @click="batchDisable" permission="monitor:alarmRule:enable">批量停用</hite-button>
            </template>
            <template v-slot:row="data">
              <alarm-label v-if="data.column.name === 'level'" :value="data.row.level"></alarm-label>
              <span
                v-if="data.column.name === 'enable'"
                :class="getTramAlarmStatusColor(data.row.enable)"
              >
                {{ data.row.enable? '启用': '停用' }}
              </span>
              <hite-checkbox v-if="data.column.name =='manualRecover'" v-model="data.row.manualRecover" disabled></hite-checkbox>
              <template v-if="data.column.name =='indicator'">
                <a
                  @click="$toPage({name: 'metricsDetail', params:{selectClass: config.resourceClass, id: data.row.indicator.id}})"
                  style="color:#18AFFF" v-if="data.row.indicator">
                  {{ data.row.indicator.label}}
                </a>
              </template>
            </template>
          </hite-main-table>
        </div>
      </div>
    </left-right-template>
    <hite-beeper type="websocket" topics="meta_class_resource" @beep="getResourceTreeData"></hite-beeper>
    <copy-rule-dialog
      v-if="copyDialogVisible"
      :visible="copyDialogVisible"
      :label="copyForm.label"
      :id="copyForm.id"
      :resourceClass="copyForm.resourceClass"
      :configResourceClass="config.resourceClass"
      @close="closeCopyDialog"
    />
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
