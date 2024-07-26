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
            <hite-button @click="addRule" permission="video:rule:add">新增</hite-button>
            <hite-button @click="batchDel" permission="video:rule:del">删除</hite-button>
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
      </div>
    </div>
    <hite-dialog title="生成视频诊断报告" :visible="sampling.visible" width="1000px" height="80%" @close="closeSampling">
      <div style="padding:2px 12px 2px 12px;" v-if="sampling.visible">
        <hite-form ref="form" :model="sampling" label-width="120px" :rules="samplingRules">
          <main class="content" style="padding:12px 1px 1px 1px;">
            <hite-row>
              <hite-col :span="12">
                <hite-form-item label="采集器">
                  <sampling-select v-model="sampling.samplingAppId"></sampling-select>
                </hite-form-item>
              </hite-col>
            </hite-row>
          </main>
        </hite-form>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeSampling">取消</hite-button>
        <hite-button @click="executeRule">开始生成</hite-button>
      </div>
    </hite-dialog>
    <hite-beeper
      type="websocket"
      topics="camera_inspect_rule"
      @beep="refreshData"
    ></hite-beeper>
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
