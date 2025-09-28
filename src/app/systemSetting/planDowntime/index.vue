<template>
  <div class="container plan-downtime-container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table
          ref="table"
          v-model="tableConfig"
          :page="page"
          @load="loadPage"
        >
          <template #headers>
            <hite-button key="add" @click="addPlanDowntime">
              新增
            </hite-button>
            <hite-button key="delete" @click="deletePlanDowntime">
              删除
            </hite-button>
          </template>
        </hite-main-table>
      </div>
    </div>

    <!-- 日志查看弹窗 -->
    <plan-downtime-log-dialog
      :visible.sync="logDialogVisible"
      :plan-downtime-id="currentPlanDowntimeId"
    />
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss" scoped>
.plan-downtime-container {
}
</style>
