<template>
  <div class="container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table v-loading="deleting" ref="table" v-model="tableConfig" :page="page" @load="loadPage">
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
              <span style="color:#52BC47" v-if="scope.row.status == 'succeed_limit'">成功(许可数量不足)</span>
              <span style="color:#F2AE00" v-if="scope.row.status == 'processing'">进行中</span>
              <span style="color:#4679FC" v-if="scope.row.status == 'interrupted'">中断</span>
              <span style="color:#F84040" v-if="scope.row.status == 'failed'">失败</span>
              <span style="color:#30B0C7" v-if="scope.row.status == 'wait'">等待</span>
            </span>
          </template>
        </hite-main-table>
      </div>
    </div>
    <discover-params-dialog
      v-if="discParamsDlCfg.visible"
      :visible="discParamsDlCfg.visible"
      :data="discParamsDlCfg.data"
      @close="closeDiscoveryParamsDialog"
    ></discover-params-dialog>
    <!-- <div class="loading" v-show="deleting">
      <div class="loading-container">
        <div class="loading-icon">
          <hite-lottie :options="lottieoptions" />
        </div>
        <div class="loading-text">发现结果正在删除中...</div>
      </div>
    </div> -->
  </div>
</template>

<script src="./index.js">
</script>
<style lang="scss" scoped>
  .loading {
    position: absolute;
    z-index: 999;
    left: 0;
    top: 0;
    width: 100%;
    height: 100%;
    background: var(--basic-bg-color);
    &-container {
      position: absolute;
      left: 50%;
      top: 50%;
      margin-left: -150px;
      margin-top: -70px;
      width: 300px;
      height: 140px;
      background: var(--basic-bg-color);
      border-radius: 8px;
    }
    &-icon {
      width: 100%;
      height: 90px;
    }
    &-text {
      text-align: center;
      color: var(--basic-font-color);
    }
  }
</style>
