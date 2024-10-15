<template>
  <hite-dialog
    class="common-dialog line-chart-dialog"
    :title="title"
    :visible="value"
    width="70%"
    top="10vh"
    @close="close"
  >
    <div class="dialog-wrapper" v-loading="dialogLoading">
      <hite-form ref="form" :model="form" label-width="120px" :rules="rules">
        <hite-row>
          <hite-col :span="16">
            <hite-form-item label="时间范围" prop="dateRange">
              <el-date-picker
                v-model="form.dateRange"
                type="datetimerange"
                range-separator="至"
                start-placeholder="开始时间"
                end-placeholder="结束时间"
                :default-time="['00:00:00', '23:59:59']"
                format="yyyy-MM-dd HH:mm"
                :picker-options="pickerOptions"
              >
              </el-date-picker>
            </hite-form-item>
          </hite-col>
          <hite-col :span="8">
            <hite-button style="height: 32px" @click="queryChart"
              >搜索</hite-button
            >
          </hite-col>
        </hite-row>
      </hite-form>

      <div class="line-chart-container">
        <div ref="chart" style="width: 100%; height: 100%"></div>
      </div>
    </div>
    <div
      slot="footer"
      class="dialog-footer"
      v-loading="dialogLoading"
      element-loading-text=" "
      element-loading-spinner=" "
    >
      <hite-button @click="close">关闭</hite-button>
    </div>
  </hite-dialog>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
.dialog-wrapper {
  padding: 16px 16px 11px;
}
.line-chart-container {
  height: 500px;
}
::v-deep {
  .hite-form .el-form-item {
    padding-right: 8px !important;
  }
}
</style>
