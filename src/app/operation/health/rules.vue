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
              <hite-enum :value="scope.row.status" :enum="scope.column.enum"></hite-enum>
            </span>
          </template>
        </hite-main-table>
      </div>
    </div>
  </div>
</template>

<script src="./rules.js">
</script>

<style lang="scss">
.health-rules-container {
  .not-executed {
    color: #339F28 !important;
  }

  .executing {
    color: #F2AE00 !important;
  }
}
</style>
