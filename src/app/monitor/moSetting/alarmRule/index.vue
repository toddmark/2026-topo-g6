<template>
  <div class="container alarmRule-container">
    <left-right-template :leftWidth="260" height="100%" containerBackGroundColor="#2C303B">
      <div class="leftsideBody" slot="leftside">
        <resource-tree 
          :nodeClick="getResourceMetrics"
          ref="resourceTree"
          @getFirstLeaf="getFirstLeaf"
        />
      </div>
      <div class="rightsideBody" slot="rightside">
        <div class="right-flexible-wrapper">
          <hite-main-table ref="table" v-model="tableConfig" :config="config" :page="page" @load="getAlarmRuleList">
            <template #headers>
              <hite-button type="primary" permission="monitor:alarmRule:add" @click="addAlarmRule">新增</hite-button>
              <hite-button type="primary" permission="monitor:alarmRule:del" @click="batchDelAlarmRule">删除</hite-button>
            </template>
            <template v-slot:row="data">
              <hite-enum
                v-if="data.column.name === 'level'"
                :class="getLevelStatusColor(data.row.level)"
                :value="data.row.level"
                enum="monitor_detector_level"
              ></hite-enum>
              <hite-checkbox v-if="data.column.name =='manualRecover'" v-model="data.row.manualRecover" disabled></hite-checkbox>
              <template v-if="data.column.name =='indicator'">
                <a 
                  @click="$router.push({name: 'metricsDetail', query:{ selectClass: config.resourceClass } , params:{id: data.row.indicator.id}})" 
                  style="color:#18AFFF" v-if="data.row.indicator">
                  {{ data.row.indicator.label}}
                </a>
              </template>
            </template>
          </hite-main-table>
        </div>
      </div>
    </left-right-template>
    <hite-beeper v-show="false" type="websocket" topics="meta_class_resource"
      @beep="getResourceTreeData"></hite-beeper>
  </div>
</template>

<script src="./index.js">
</script>
<style lang="scss" scoped>
.alarmRule-container {
  .urgency {
    color: #F84040;
  }
  .senior {
    color: #AC2DE9;
  }
  .lurgency {
    color: #F88240;
  }
  .general {
    color: #F2EB40;
  }
  .hint {
    color: #44B2FF;
  }
}
</style>