<template>
  <div>
    <div class="line-chart-header">
      <div class="title">{{ title }}</div>
    </div>
    <div class="line-chart-body">
      <hite-form ref="form" :model="form" label-width="110px" :rules="rules">
        <hite-row>
          <hite-col :span="16">
            <hite-form-item
              label="自定义时间段"
              prop="dateRange"
              :show-message="false"
            >
              <el-date-picker
                v-model="form.dateRange"
                ref="datePicker"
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
  </div>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
.line-chart-container {
  height: 250px;
}
::v-deep {
  .hite-form .el-form-item {
    padding-right: 8px !important;
  }
}
.line-chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 36px;
  padding: 0 18px 0 16px;
  background: var(--dashboard-widget-item-header-bg);
  border: 1px solid var(--dashboard-widget-item-border);
  border-radius: 8px 8px 0 0;
  position: relative;
  &::before {
    content: "";
    position: absolute;
    left: 0;
    top: 50%;
    -webkit-transform: translateY(-50%);
    transform: translateY(-50%);
    width: 2px;
    height: 15px;
    background: #1890ff;
  }
  .title {
    font-size: 14px;
    font-weight: 600;
    color: var(--basic-font-color);
  }
}
.line-chart-body {
  background: var(--basic-bg-color);
  border: 1px solid var(--dashboard-widget-item-border);
  border-radius: 0 0 8px 8px;
  border-top: 0;
  flex: 1;
  overflow: hidden;
  position: relative;
  padding-top: 8px;
}
</style>
