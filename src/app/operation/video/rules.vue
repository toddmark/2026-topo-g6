<template>
  <div class="container video-rules-container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table
          ref="table"
          v-model="tableConfig"
          :page="page"
          @load="queryRules"
        >
          <template #headers>
            <hite-button @click="addRule">新增</hite-button>
            <hite-button @click="batchDel">删除</hite-button>
          </template>
          <template slot-scope="scope" slot="row">
            <span :class="changeStatusColor(scope.row.status)">
              <hite-enum
                :value="scope.row.status"
                :options="scope.column.options"
              ></hite-enum>
            </span>
          </template>
        </hite-main-table>
        <hite-beeper
          type="websocket"
          topics="video_rule_change"
          @beep="refreshData"
        ></hite-beeper>
      </div>
    </div>
  </div>
</template>
<script src="./rules.js">
</script>
<style lang="scss" scoped>
.video-rules-container {
  .succeed {
    color: #339f28 !important;
  }

  .failed {
    color: #fc3c3c !important;
  }

  .executing {
    color: #f2ae00 !important;
  }
}
</style>
