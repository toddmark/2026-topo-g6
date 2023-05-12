<template>
  <div class="container metrics-container">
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
          <hite-main-table ref="table" v-model="tableConfig" :config="config" :page="page" @load="getMetricsList">
            <template #headers>
              <hite-permission-button type="primary" permission="monitor:indicator:add" @click="addMetrics">新增</hite-permission-button>
              <hite-permission-button type="primary" permission="monitor:indicator:del" @click="batchDelMetrics">删除</hite-permission-button>
            </template>
            <template v-slot:row="scope">
              <span v-if="scope.column.name == 'resourceClass'">
                {{ resourceList[scope.row.resourceClass]? resourceList[scope.row.resourceClass].label: scope.row.resourceClass }}
              </span>
              <a @click="$router.push({name: 'metricsDetail', query:{ selectClass: config.selectClass } , params:{id: scope.row.id}})" style="color:#18AFFF" v-if="scope.column.name == 'label'">{{ scope.row.label }}</a>
            </template>
          </hite-main-table>
        </div>
      </div>
    </left-right-template>
  </div>
</template>

<script src="./index.js">
</script>