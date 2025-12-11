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
            <hite-button v-permission="['sso:shutdownPlan:add']" key="add" @click="addPlanDowntime"> 新增 </hite-button>
            <hite-button v-permission="['sso:shutdownPlan:del']" key="delete" @click="deletePlanDowntime">
              删除
            </hite-button>
          </template>

          <template v-slot:row="data">
            <div v-if="data.column.name === 'planPeriod'">
              {{ formatTime(data.row.planStartTime) }}-{{
                formatTime(data.row.planEndTime)
              }}
            </div>
            <hite-enum
              v-if="data.column.name === 'status'"
              :class="getStatusColor(data.row.status)"
              :value="data.row.status"
              :options="[
                { value: 0, label: '未开始' },
                { value: 1, label: '进行中' },
                { value: 2, label: '已完成' },
              ]"
            ></hite-enum>
          </template>
        </hite-main-table>

        <!-- 日志弹窗 -->
        <plan-downtime-log-dialog
          :visible.sync="logDialogVisible"
          :plan-id="currentPlan ? currentPlan.id : null"
          :plan-name="currentPlan ? currentPlan.name : ''"
        />
      </div>
    </div>
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.plan-downtime-container {
}
</style>
