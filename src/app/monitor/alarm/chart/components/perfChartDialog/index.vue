<template>
  <hite-dialog title="图表数据" :visible="visible" width="900px" @close="close">
    <div class="dialog-wrapper">
      <div class="search-condition">
        <hite-form
          :model="form"
          label-position="right"
          label-width="120px"
          ref="form"
          inline
        >
          <hite-form-item label="" prop="timeRange">
            <el-radio-group v-model="form.timeRange" @input="timeRangeChange">
              <el-radio label="1">近24小时</el-radio>
              <el-radio label="7">近7天</el-radio>
              <el-radio label="30">近30天</el-radio>
              <el-radio label="custom" style="">
                <span style="margin-right: 4px">自定义</span>
              </el-radio>
              <div
                v-if="form.timeRange == 'custom'"
                class="date-picker-wrapper"
              >
                <el-date-picker
                  v-model="timeRangeForm.dateTimeRange"
                  :disabled="form.timeRange != 'custom'"
                  type="datetimerange"
                  range-separator="至"
                  start-placeholder="开始日期"
                  end-placeholder="结束日期"
                  :picker-options="pickerOptions"
                  :default-time="['00:00:00', '00:00:00']"
                  format="yyyy-MM-dd HH:mm:ss"
                  @change="datePickerChange"
                  class="date-picker"
                >
                </el-date-picker>
              </div>
              <el-radio v-if="isShowRealTime" label="realTime"
                >实时数据</el-radio
              >
            </el-radio-group>
          </hite-form-item>
        </hite-form>
      </div>
      <real-time-chart
        v-if="isShowRealTimeChart"
        key="realTimeChart"
        :data="data"
      />
      <history-chart
        v-else
        key="historyChart"
        :data="data"
        :timeRangeForm="timeRangeForm"
        :form="form"
      />
    </div>
    <div slot="footer" class="dialog-footer">
      <hite-button key="confirm" @click="close">确定</hite-button>
    </div>
  </hite-dialog>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.search-condition {
  padding-top: 8px;
  padding-left: 24px;
}

.date-picker-wrapper {
  display: inline-block;
  width: 400px;
  margin-right: 8px;
}
</style>
