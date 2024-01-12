<template>
  <div class="container health-rules-container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table ref="table" v-model="tableConfig" :page="page" @load="queryRules">
          <template #headers>
            <hite-button type="primary" permission="health:rule:add" @click="addRule">新增</hite-button>
            <hite-button type="primary" permission="health:rule:del" @click="batchDelRules">删除</hite-button>
          </template>
          <template slot-scope="scope" slot="row">
            <span :class="changeStatusColor(scope.row.status)">
              <hite-enum :value="scope.row.status" :options="scope.column.options"></hite-enum>
            </span>
          </template>
        </hite-main-table>
        <hite-beeper type="websocket" topics="health_rule_change" @beep="refreshData"></hite-beeper>
      </div>
    </div>
  </div>
</template>

<script src="./rules.js">
</script>

<style lang="scss">
.health-rules-container {
  .succeed {
    color: #339F28 !important;
  }

  .failed {
    color: #FC3C3C !important;
  }

  .executing {
    color: #F2AE00 !important;
  }
}
</style>
