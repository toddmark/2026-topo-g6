<template>
  <div class="container health-view-report-container" v-loading="loading">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button @click="goBack">返回</hite-button>
        <hite-button class="exportPDF" @click="exportPdfWithPagingGood"
          >导出PDF</hite-button
        >
      </div>
      <div class="main-content">
        <div class="outer-line" ref="healthViewReportContent">
          <watermark
            ref="watermark"
            :input-text="report.healthReportStyle[2].value"
            v-if="
              report.healthReportStyle &&
              report.healthReportStyle.length &&
              report.healthReportStyle[2].enable &&
              report.healthReportStyle[2].value
            "
          />
          <div class="health-view-report-content">
            <div class="report-header">
              <div class="report-score-chart" ref="reportScoreChart"></div>
              <div class="report-title-container">
                <div class="report-title-up">
                  <div class="report-title">
                    {{ report.title }}
                  </div>
                  <div
                    class="report-company"
                    v-if="
                      report.healthReportStyle &&
                      report.healthReportStyle.length &&
                      report.healthReportStyle[1].enable &&
                      report.healthReportStyle[1].value
                    "
                  >
                    单&emsp;&emsp;位: {{ report.healthReportStyle[1].value }}
                  </div>
                  <div class="report-time">
                    生成时间:
                    {{ __formatTime(report.reportTime, "YYYY-MM-DD HH:mm:ss") }}
                  </div>
                </div>
                <div class="report-title-down">
                  <div style="display: flex; flex-direction: row">
                    <div class="report-score">当前网络环境体检得分：</div>
                    <div class="report-score-big" :style="scoreColor()">
                      {{ report.score }}
                    </div>
                  </div>
                  <div class="report-count">
                    共扫描了 {{ report.deviceCount }} 台设备，有&nbsp;<span
                      class="low-score"
                      style="color: #fc3c3c"
                      >{{ reportComputed.issueCount }}</span
                    >&nbsp;个问题需要处理<span
                      v-if="reportComputed.issueCount > 0"
                      >，建议您关注。</span
                    ><span v-else>。</span>
                  </div>
                </div>
              </div>
            </div>
            <div class="report-summary">
              <div
                class="report-summary-text"
                v-if="reportComputed.issueCount > 0"
              >
                待评估检测项
                <span class="report-summary-text-issue" style="color: #fc3c3c"
                  >({{ reportComputed.issueCount }})</span
                >
              </div>
              <div class="report-summary-line"></div>
            </div>
            <div
              class="report-details"
              v-if="reportComputed.issueCount > 0"
              style="display: flex; flex-direction: column"
            >
              <template v-for="category in report.categoryList">
                <div
                  v-if="category.itemList && category.itemList.length"
                  :key="category.name"
                  class="report-detail"
                >
                  <div
                    class="category"
                    style="
                      display: flex;
                      align-items: center;
                      padding-bottom: 11px;
                    "
                  >
                    <img
                      :src="
                        '/static/images/health/health_' + category.name + '.svg'
                      "
                      style="width: 16px; height: 16px"
                    />
                    <span
                      class="category-label"
                      style="
                        font-size: 14px;
                        font-weight: 600;
                        color: var(--basic-font-color);
                        line-height: 22px;
                        padding-left: 8px;
                      "
                      >{{ category.description }}</span
                    >
                  </div>
                  <template v-for="item in category.itemList">
                    <div
                      v-if="item.ipList && item.ipList.length"
                      :key="item.name"
                      class="item"
                      style="display: flex; padding-bottom: 10px"
                    >
                      <img
                        :src="'/static/images/health/health_point.svg'"
                        style="
                          width: 16px;
                          height: 16px;
                          padding: 8px 5px 2px 5px;
                        "
                      />
                      <span
                        style="
                          padding-left: 8px;
                          display: flex;
                          flex-wrap: wrap;
                        "
                      >
                        <span
                          class="item-label"
                          style="
                            display: flex;
                            font-size: 14px;
                            font-weight: 400;
                            color: var(--basic-font-color);
                            line-height: 22px;
                          "
                          >{{ item.label }}：</span
                        >
                        <span v-for="ip in item.ipList" :key="ip" class="ip">{{
                          ip
                        }}</span>
                      </span>
                    </div>
                  </template>
                </div>
              </template>
            </div>
            <div
              class="report-details"
              v-if="reportComputed.issueCount === 0"
              style="display: flex; flex-direction: column; align-items: center"
            >
              <img
                src="/static/images/health_100.svg"
                style="width: 800px; height: 320px; display: flex"
              />
              <div class="score_100_font">当前网络环境健康</div>
            </div>
            <div class="report-end">
              <div
                class="avatar"
                style="display: flex; margin-top: 19px; margin-bottom: 5px"
                v-if="
                  report.healthReportStyle &&
                  report.healthReportStyle.length &&
                  report.healthReportStyle[5].enable &&
                  report.healthReportStyle[5].value
                "
              >
                <img-setting
                  ref="imgSetting"
                  v-model="report.healthReportStyle[5].value"
                  category="health.qrcode"
                  auto-commit
                  :imgSize="24"
                  :disabled="true"
                />
              </div>
              <div
                class="hotline"
                v-if="
                  report.healthReportStyle &&
                  report.healthReportStyle.length &&
                  report.healthReportStyle[3].enable &&
                  report.healthReportStyle[3].value
                "
              >
                技术支持: {{ report.healthReportStyle[3].value }}
              </div>
              <div
                class="distributor"
                v-if="
                  report.healthReportStyle &&
                  report.healthReportStyle.length &&
                  report.healthReportStyle[4].enable &&
                  report.healthReportStyle[4].value
                "
              >
                报告出品: {{ report.healthReportStyle[4].value }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script src="./reportView.js"></script>

<style lang="scss" scoped>
.main-collapse-wrapper {
  padding: 0;
}
.btns-wrapper {
  padding: 5px 8px;
  background-color: var(--tags-view-bg);
  border-bottom: 1px solid var(--basic-border-color);
}
.exportPDF {
  min-width: 87px !important;
}
.outer-line {
  position: relative;
  display: flex;
  flex-direction: column;
}
.main-content {
  display: flex;
  flex-direction: column;
  align-content: center;
  flex-wrap: wrap;
}
.health-view-report-content {
  display: flex;
  flex-direction: column;
  position: relative;
  margin-left: 0;
  border-radius: 5px;
  background: var(--basic-bg-color);
  color: #2c3140;
  width: 1200px;
  margin: 0 auto;
  padding: 0 50px;
}
.report-header {
  margin-top: 70px;
  display: flex;
  flex-direction: row;
}
.report-score-chart {
  flex: 1;
  display: flex;
}
.report-title-container {
  width: 511px;
  display: flex;
  flex-direction: column;
  margin-left: 19px;
}
.report-title-up {
  display: flex;
  flex-direction: column;
  padding-left: 30px;
  padding-top: 4px;
}
.report-title {
  display: flex;
  height: 40px;
  font-size: 24px;
  font-weight: 600;
  color: var(--basic-font-color);
  line-height: 40px;
}
.report-company {
  display: flex;
  height: 24px;
  font-size: 16px;
  font-weight: 400;
  color: var(--basic-font-color);
  line-height: 24px;
  margin-top: 5px;
}
.report-time {
  display: flex;
  height: 24px;
  font-size: 16px;
  font-weight: 400;
  color: var(--basic-font-color);
  line-height: 24px;
  margin-top: 8px;
}
.report-title-down {
  display: flex;
  flex-direction: column;
  margin-top: 16px;
  padding-top: 4px;
  padding-left: 30px;
  height: 112px;
  background: var(--left-menu-bg);
  border-radius: 4px 4px 4px 4px;
  opacity: 1;
}
.report-score {
  display: flex;
  margin-top: 29px;
  height: 24px;
  font-size: 24px;
  font-weight: 600;
  color: var(--basic-font-color);
  line-height: 24px;
}
.report-score-big {
  display: flex;
  width: 65px;
  height: 64px;
  font-size: 56px;
  font-weight: 600;
  line-height: 64px;
}
.report-count {
  display: flex;
  height: 24px;
  font-size: 16px;
  font-weight: 400;
  color: var(--basic-font-color);
  line-height: 24px;
  margin-top: 4px;
}
.report-summary {
  display: flex;
  align-items: center;
}
.report-summary-text {
  flex-grow: 1;
  margin-right: 10px;
  height: 24px;
  font-size: 20px;
  font-weight: 600;
  color: var(--basic-font-color);
  line-height: 24px;
}
.report-summary-line {
  flex-grow: 9999;
  background-color: var(--basic-border-color);
  height: 1px;
  margin: 32px 0 28px 0;
}
.report-detail {
  display: flex;
  flex-direction: column;
  background: var(--left-menu-bg);
  border-radius: 4px 4px 4px 4px;
  margin-top: 5px;
  padding: 16px 45px 1px 45px;
}
.score_100_font {
  display: flex;
  height: 24px;
  font-size: 16px;
  color: var(--basic-font-color);
  line-height: 24px;
}
.report-end {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-bottom: 21px;
}
.hotline {
  display: flex;
  height: 22px;
  font-size: 14px;
  font-weight: 400;
  color: var(--basic-font-color);
  line-height: 22px;
}
.distributor {
  display: flex;
  height: 22px;
  font-size: 14px;
  font-weight: 400;
  color: var(--basic-font-color);
  line-height: 22px;
}
.ip {
  display: flex;
  font-size: 14px;
  font-weight: 400;
  color: var(--basic-font-color);
  line-height: 22px;
  height: 24px;
  background: var(--select-el-tag_bg);
  border-radius: 4px 4px 4px 4px;
  opacity: 1;
  border: 1px solid var(--select-el-tag_border);
  margin-right: 4px;
  margin-bottom: 10px;
  padding: 1px 8px 1px 8px;
}
::v-deep {
  .main-icon {
    border-radius: 0;
  }
}
</style>
