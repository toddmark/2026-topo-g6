<template>
  <div class="container health-reports-container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table ref="table" v-model="tableConfig" :page="page" @load="queryReports">
          <template #headers>
            <hite-button permission="health:report:del" @click="batchDelReports">删除</hite-button>
          </template>
          <template slot-scope="scope" slot="row">
            <span :class="changeStatusColor(scope.row.status)" v-if="scope.column.name==='status'">
              <hite-enum :value="scope.row.status" :options="scope.column.options"></hite-enum>
            </span>
            <span class="router-link" v-if="scope.column.name==='label' && scope.row.status==='1'">
              <span @click="viewReport(scope.row)">{{ scope.row.label }}</span>
            </span>
            <span v-if="scope.column.name==='label' && scope.row.status!=='1'">
              <span>{{ scope.row.label }}</span>
            </span>
            <span class="router-link" v-if="scope.column.name==='healthRuleLabel'">
              <span @click="viewRule(scope.row)">{{ scope.row.healthRuleLabel }}</span>
            </span>
          </template>
        </hite-main-table>
        <hite-beeper type="websocket" topics="health_report_change" @beep="refreshData"></hite-beeper>
        <hite-beeper type="websocket" topics="health_rule_change" @beep="refreshData"></hite-beeper>
      </div>
    </div>
  </div>
</template>

<script src="./reports.js">
</script>

<style lang="scss">
.health-reports-container {
  .succeed {
    color: #339F28 !important;
  }

  .failed {
    color: #FC3C3C !important;
  }

  .executing {
    color: #F2AE00 !important;
  }

  .router-link {
    display: block;
    overflow: hidden;
    white-space: nowrap;
    text-overflow:ellipsis;
    color: #18AFFF;
    cursor: pointer;
  }
}
</style>
