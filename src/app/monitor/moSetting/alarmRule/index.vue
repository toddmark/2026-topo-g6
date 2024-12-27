<template>
  <div class="container alarmRule-container">
    <left-right-template :leftWidth="260" height="100%">
      <div class="leftsideBody" slot="leftside">
        <resource-tree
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
              <hite-button @click="addAlarmRule" permission="monitor:alarmRule:add">新增</hite-button>
              <hite-button @click="batchDelAlarmRule" permission="monitor:alarmRule:del">删除</hite-button>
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
    <hite-dialog :title="'复制告警规则[' + copyForm.label + ']'" :visible.sync="copyDialogVisible" width="500px" @close="closeCopyDialog">
      <div class="dialog-wrapper" v-loading="copyLoading" v-if="copyDialogVisible">
        <hite-form :model="copyForm" :rules="copyRules" label-position="left" label-width="128px"
          ref="copyForm" class="dialog-form">
          <hite-row>
            <hite-form-item label="资源类型" prop="resourceClass">
              <meta-resource v-model="copyForm.resourceClass" :root="__getMetaClass(config.resourceClass).parent || 'Resource'"></meta-resource>
            </hite-form-item>
          </hite-row>
        </hite-form>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeCopyDialog">取消</hite-button>
        <hite-button @click="confirmCopy">保存</hite-button>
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
