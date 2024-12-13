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
            <template v-if="scope.column.name == 'planName'">
              <hite-cell-tooltip
                :value="scope.row.planName"
                is-link
                @click="showPlan(scope.row)"
              />
            </template>
            <span v-if="scope.column.name == 'status'">
              <span style="color:#52BC47" v-if="scope.row.status == 'succeed'">成功</span>
              <span style="color:#F2AE00" v-if="scope.row.status == 'processing'">进行中</span>
              <span style="color:#4679FC" v-if="scope.row.status == 'interrupted'">中断</span>
              <span style="color:#F84040" v-if="scope.row.status == 'failed'">失败</span>
              <span style="color:#30B0C7" v-if="scope.row.status == 'wait'">等待</span>
            </span>
          </template>
        </hite-main-table>
      </div>
    </div>
    <discovery-params-dialog
      v-if="discParamsDlCfg.visible"
      :visible="discParamsDlCfg.visible"
      :data="discParamsDlCfg.data"
      @close="closeDiscoveryParamsDialog"
    ></discovery-params-dialog>
  </div>
</template>

<script src="./index.js">
</script>
