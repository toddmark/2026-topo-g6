<template>
  <div class="container metrics-container">
    <left-right-template :leftWidth="235" height="100%">
      <div class="leftsideBody" slot="leftside">
        <resource-tree
          ref="resourceTree"
          :ignore="['Subnet', 'ipDevice', 'macDevice', 'hubDevice', 'unknownSwitch']"
          @nodeClick="getResourceMetrics"
        />
      </div>
      <div class="rightsideBody" slot="rightside">
        <div class="right-flexible-wrapper">
          <hite-main-table ref="table" v-model="tableConfig" :page="page" :immediate="false" @load="getMetricsList">
            <template #headers>
              <hite-button key="add" permission="monitor:metrics:add" @click="addMetrics">新增</hite-button>
              <hite-button key="delete" permission="monitor:metrics:del" @click="batchDelMetrics">删除</hite-button>
            </template>
            <template v-slot:row="scope">
              <a @click="$toPage({name: 'metricsDetail', params:{selectClass: config.selectClass, id: scope.row.id}})" style="color:#18AFFF" v-if="scope.column.name == 'label'">{{ scope.row.label }}</a>
            </template>
          </hite-main-table>
        </div>
      </div>
    </left-right-template>
    <hite-beeper type="websocket" :topics="['meta_class_resource','monitor_indicator']" @beep="getResourceTreeData"></hite-beeper>
  </div>
</template>

<script src="./index.js">
</script>
