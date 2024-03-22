<template>
  <div class="container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table ref="table" v-model="tableConfig" :page="page" @load="loadPage">
          <template #headers>
            <hite-button v-permission="['resource:discoveryRecord:del']" type="primary" @click="deletes">删除</hite-button>
          </template>
          <template v-slot:row="scope">
            <span v-if="scope.column.name == 'interval' && scope.row.endTime != null">{{ __formatDuration(scope.row.startTime, scope.row.endTime)}}</span>
            <el-link :underline="false" v-if="scope.column.name == 'planName'" type="primary"
              @click="showPlan(scope.row)">{{ scope.row.planName }}</el-link>
            <span v-if="scope.column.name == 'status'">
              <span style="color:#52BC47" v-if="scope.row.status == 'succeed'">成功</span>
              <span style="color:#F2AE00" v-if="scope.row.status == 'processing'">进行中</span>
              <span style="color:#4679FC" v-if="scope.row.status == 'interrupted'">中断</span>
              <span style="color:#F84040" v-if="scope.row.status == 'failed'">失败</span>
            </span>
          </template>
        </hite-main-table>
      </div>
    </div>
    <hite-dialog :title="'规则参数'" :visible="plan.visible" width="1000px" height="80%" @close="closePlan">
      <div style="padding:2px 12px 2px 12px;" v-if="plan.visible">
        <main class="content" style="padding:12px 1px 1px 1px;">
          <plan-info :params="plan.data"></plan-info>
        </main>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="closePlan">关闭</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script src="./index.js">
</script>
