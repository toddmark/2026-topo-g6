<template>
  <div class="container reportRule-container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table ref="table" v-model="tableConfig" :page="page" @load="getReportRuleList">
          <template #headers>     
            <hite-permission-button type="primary" permission="report:rule:add" actionName="reportRule" @click="addReportRule">新增</hite-permission-button>
            <hite-permission-button type="primary" permission="report:rule:del" actionName="reportRule" @click="batchDelReportRule">删除</hite-permission-button>
          </template>
          <template v-slot:row="data">
            <hite-enum
              v-if="data.column.name === 'enable'"
              :class="getRuleStatusColor(data.row.enable)"
              :value="data.row.enable"
              enum="report_rule_status"
            ></hite-enum>
            <hite-enum 
              v-if="data.column.name =='status'"
              :class="getExecStatusColor(data.row.status)"
              :value="data.row.status"
              enum="report_exec_status"
            ></hite-enum>
          </template>
        </hite-main-table>
      </div>
    </div>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss">
  .reportRule-container {

    .node-btns {
      font-size: 16px;
      .btn-icon {
        padding: 3px 3px;
      }
    }
    
    .table_first {
        color: #1890FF;
    }
    
  }
</style>