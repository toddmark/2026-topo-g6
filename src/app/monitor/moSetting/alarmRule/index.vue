<template>
  <div class="container alarmRule-container">
    <left-right-template :leftWidth="284" height="100%" containerBackGroundColor="#14161A">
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
                v-if="data.column.name === 'status'"
                :class="getEnableStatusColor(data.row.status)"
                :value="data.row.status"
                enum="report_rule_status"
              ></hite-enum>
              <span v-if="data.column.name =='level'" :class="getLevelStatusColor(data.row.level)">{{ data.row.level }}</span>
              <a v-if="data.column.name == 'metricsName'" @click="$router.push({name: 'metricsDetail', query:{ selectClass: config.selectClass } , params:{id: data.row.metricsId}})" style="color:#18AFFF">{{ data.row.metricsName }}</a>
              <hite-checkbox v-if="data.column.name =='manRecover'" v-model="data.row.manRecover"></hite-checkbox>
            </template>
          </hite-main-table>
        </div>
      </div>
    </left-right-template>
  </div>
</template>

<script src="./index.js">
</script>