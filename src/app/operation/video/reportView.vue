<template>
  <div class="container health-view-report-container" v-loading="loading">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button @click="goBack">返回</hite-button>
        <hite-button class="exportPDF" @click="exportPdfWithPagingGood"
          >下载PDF</hite-button
        >
      </div>
      <div class="main-content">
        <div class="outer-line" ref="healthViewReportContent">
          <watermark
            ref="watermark"
            :input-text="report.styleConfig[2].value"
            v-if="
              report.styleConfig &&
              report.styleConfig[2] &&
              report.styleConfig[2].enable &&
              report.styleConfig[2].value
            "
          />
          <div class="health-view-report-content">
            <div class="report-header">
              <div v-if="reportComputed.issueCount > 0" class="report-score-chart" ref="reportScoreChart"></div>
              <div class="report-title-container">
                <div class="report-title-up">
                  <div class="report-title">
                    {{ report.title }}
                  </div>
                  <div
                    class="report-company"
                    v-if="
                      report.styleConfig &&
                      report.styleConfig[1] &&
                      report.styleConfig[1].enable &&
                      report.styleConfig[1].value
                    "
                  >
                    单&emsp;&emsp;位: {{ report.styleConfig[1].value }}
                  </div>
                  <div class="report-time">
                    生成时间:
                    {{ __formatTime(report.createdTime, "YYYY-MM-DD HH:mm:ss") }}
                  </div>
                  <div class="report-count">
                    共扫描了 {{ report.result && report.result.total }} 台设备，有&nbsp;<span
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
              <template v-for="category in report.result.resultList">
                <div
                  v-if="category.ipList && category.ipList.length"
                  :key="category.inspectStrategy"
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
                    <i class="iconfont" style="font-size: 16px; line-height: 22px; color: #45B1FF;" v-html="typeIcon[category.inspectStrategy]"></i>
                    <span
                      class="category-label"
                      style="
                        font-size: 14px;
                        font-weight: 600;
                        color: #262626;
                        line-height: 22px;
                        padding-left: 8px;
                      "
                      >{{ category.label }}</span
                    >
                  </div>
                  <div
                    :key="category.inspectStrategy"
                    class="item"
                    style="display: flex; padding-bottom: 10px"
                  >
                    <span
                      style="
                        padding-left: 8px;
                        display: flex;
                        flex-wrap: wrap;
                      "
                    >
                      <el-tooltip effect="dark" placement="top-start" :disabled="category.inspectStrategy === 'unknown'" v-for="ipObj in category.ipList" :key="ipObj.ip">
                        <template slot="content">
                          <div>
                            <div v-for="threshold in strategyThreshold[category.inspectStrategy]" :key="threshold.label">
                              {{ threshold.label.replace('阈值', '检测值') }}: {{ ipObj[threshold.name] }}
                            </div>
                          </div>
                        </template>
                        <span class="ip">{{ ipObj.ip }}</span>
                      </el-tooltip>
                    </span>
                  </div>
                </div>
              </template>
            </div>
            <div
              class="report-details"
              v-else-if="reportComputed.issueCount === 0"
              style="display: flex; flex-direction: column; align-items: center"
            >
              <img
                src="/static/images/health_100.svg"
                style="width: 800px; height: 320px; display: flex"
              />
              <div class="score_100_font">当前摄像头质量健康</div>
            </div>
            <div class="report-end">
              <div
                class="avatar"
                style="display: flex; margin-top: 19px; margin-bottom: 5px"
                v-if="
                  report.styleConfig &&
                  report.styleConfig[5] &&
                  report.styleConfig[5].enable &&
                  report.styleConfig[5].value
                "
              >
                <img-setting
                  ref="imgSetting"
                  v-model="report.styleConfig[5].value"
                  category="video.qrcode"
                  auto-commit
                  :imgSize="24"
                  :disabled="true"
                  svg2Base64
                />
              </div>
              <div
                class="hotline"
                v-if="
                  report.styleConfig &&
                  report.styleConfig[3] &&
                  report.styleConfig[3].enable &&
                  report.styleConfig[3].value
                "
              >
                技术支持: {{ report.styleConfig[3].value }}
              </div>
              <div
                class="distributor"
                v-if="
                  report.styleConfig &&
                  report.styleConfig[4] &&
                  report.styleConfig[4].enable &&
                  report.styleConfig[4].value
                "
              >
                报告出品: {{ report.styleConfig[4].value }}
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
  background: #FFFFFF;
  color: #2c3140;
  padding: 5px 50px;
  width: 1350px;
  margin: 0 auto;
}
.report-header {
  margin-top: 70px;
  display: flex;
  flex-direction: row;
  min-height: 201px;
}
.report-score-chart {
  flex: 1;
  display: flex;
}
.report-title-container {
  width: 480px;
  display: flex;
  flex-direction: column;
  margin-left: 50px;
}
.report-title-up {
  display: flex;
  flex-direction: column;
  padding-top: 27px;
}
.report-title {
  display: flex;
  height: 40px;
  font-size: 24px;
  font-weight: 600;
  color: #262626;
  line-height: 40px;
}
.report-company {
  display: flex;
  height: 24px;
  font-size: 16px;
  font-weight: 400;
  color: #262626;
  line-height: 24px;
  margin-top: 5px;
}
.report-time {
  display: flex;
  height: 24px;
  font-size: 16px;
  font-weight: 400;
  color: #262626;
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
  background: #FBFBFB;
  border-radius: 4px 4px 4px 4px;
  opacity: 1;
}
.report-count {
  display: flex;
  height: 24px;
  font-size: 16px;
  font-weight: 400;
  color: #262626;
  line-height: 24px;
  margin-top: 8px;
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
  color: #262626;
  line-height: 24px;
}
.report-summary-line {
  flex-grow: 9999;
  background-color: rgba(217, 217, 217, 1);
  height: 1px;
  margin: 32px 0 28px 0;
}
.report-detail {
  display: flex;
  flex-direction: column;
  background: #FBFBFB;
  border-radius: 4px 4px 4px 4px;
  margin-top: 5px;
  padding: 16px 45px 1px 45px;
}
.score_100_font {
  display: flex;
  height: 24px;
  font-size: 16px;
  color: #262626;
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
  color: #262626;
  line-height: 22px;
}
.distributor {
  display: flex;
  height: 22px;
  font-size: 14px;
  font-weight: 400;
  color: #262626;
  line-height: 22px;
}
.ip {
  display: flex;
  font-size: 14px;
  font-weight: 400;
  color: #262626;
  line-height: 20px;
  height: 24px;
  background: #F4F4F5;
  border-radius: 4px 4px 4px 4px;
  opacity: 1;
  border: 1px solid #E9E9EB;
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
