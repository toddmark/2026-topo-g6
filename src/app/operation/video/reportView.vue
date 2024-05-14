<template>
  <div class="container health-view-report-container" v-loading="loading">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button @click="goBack">返回</hite-button>
        <hite-button @click="exportPdfWithPagingGood">下载PDF</hite-button>
      </div>
      <div
        class="main-content"
        style="
          display: flex;
          flex-direction: column;
          align-content: center;
          flex-wrap: wrap;
        "
      >
        <div
          class="outer-line"
          ref="healthViewReportContent"
          style="display: flex; flex-direction: column"
        >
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
          <div
            class="health-view-report-content"
            style="
              display: flex;
              flex-direction: column;
              position: relative;
              margin-left: 0;
              padding: 5px 50px 5px 50px;
              min-width: 1300px;
              max-width: 1300px;
              height: fit-content;
              border-radius: 5px;
              background: #ffffff;
              color: #2c3140;
            "
          >
            <div
              class="report-header"
              style="display: flex; flex-direction: row"
            >
              <div
                class="report-score-chart"
                ref="reportScoreChart"
                style="display: flex; width: 412px; height: 350px"
              ></div>
              <div
                class="report-title-container"
                style="display: flex; flex-direction: column; flex-grow: 1"
              >
                <div
                  class="report-title-up"
                  style="
                    display: flex;
                    flex-direction: column;
                    margin-top: 70px;
                    padding-left: 30px;
                    padding-top: 4px;
                  "
                >
                  <div
                    class="report-title"
                    style="
                      display: flex;
                      height: 40px;
                      font-size: 24px;
                      font-weight: 600;
                      color: #262626;
                      line-height: 40px;
                    "
                  >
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
                    style="
                      display: flex;
                      height: 24px;
                      font-size: 16px;
                      font-weight: 400;
                      color: #262626;
                      line-height: 24px;
                    "
                  >
                    单&emsp;&emsp;位: {{ report.healthReportStyle[1].value }}
                  </div>
                  <div
                    class="report-time"
                    style="
                      display: flex;
                      height: 24px;
                      font-size: 16px;
                      font-weight: 400;
                      color: #262626;
                      line-height: 24px;
                    "
                  >
                    生成时间:
                    {{ __formatTime(report.reportTime, "YYYY-MM-DD HH:mm:ss") }}
                  </div>
                </div>
                <div
                  class="report-title-down"
                  style="
                    display: flex;
                    flex-direction: column;
                    margin-top: 30px;
                    padding-top: 4px;
                    padding-left: 30px;
                    height: 112px;
                    background: #fbfbfb;
                    border-radius: 4px 4px 4px 4px;
                    opacity: 1;
                  "
                >
                  <div style="display: flex; flex-direction: row">
                    <div
                      class="report-score"
                      style="
                        display: flex;
                        margin-top: 29px;
                        height: 24px;
                        font-size: 24px;
                        font-weight: 600;
                        color: #262626;
                        line-height: 24px;
                      "
                    >
                      当前网络环境体检得分：
                    </div>
                    <div
                      class="report-score-big"
                      style="
                        display: flex;
                        width: 65px;
                        height: 64px;
                        font-size: 56px;
                        font-weight: 600;
                        line-height: 64px;
                      "
                      :style="scoreColor()"
                    >
                      {{ report.score }}
                    </div>
                  </div>
                  <div
                    class="report-count"
                    style="
                      display: flex;
                      height: 24px;
                      font-size: 16px;
                      font-weight: 400;
                      color: #262626;
                      line-height: 24px;
                    "
                  >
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
            <div
              class="report-summary"
              style="display: flex; align-items: center"
            >
              <div
                class="report-summary-text"
                style="
                  flex-grow: 1;
                  margin-right: 10px;
                  height: 24px;
                  font-size: 20px;
                  font-weight: 600;
                  color: #262626;
                  line-height: 24px;
                "
                v-if="reportComputed.issueCount > 0"
              >
                待评估检测项
                <span class="report-summary-text-issue" style="color: #fc3c3c"
                  >({{ reportComputed.issueCount }})</span
                >
              </div>
              <div
                class="report-summary-line"
                style="
                  flex-grow: 9999;
                  background-color: rgba(217, 217, 217, 1);
                  height: 1px;
                  margin: 32px 0 28px 0;
                "
              ></div>
            </div>
            <div
              class="report-details"
              v-if="reportComputed.issueCount > 0"
              style="display: flex; flex-direction: column"
            >
              <div
                v-for="category in report.categoryList"
                :key="category.name"
                v-if="category.itemList && category.itemList.length"
                class="report-detail"
                style="
                  display: flex;
                  flex-direction: column;
                  background: #fbfbfb;
                  border-radius: 4px 4px 4px 4px;
                  margin-top: 5px;
                  padding: 16px 45px 1px 45px;
                "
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
                      color: #262626;
                      line-height: 22px;
                      padding-left: 8px;
                    "
                    >{{ category.description }}</span
                  >
                </div>
                <div
                  v-for="item in category.itemList"
                  :key="item.name"
                  v-if="item.ipList && item.ipList.length"
                  class="item"
                  style="display: flex; padding-bottom: 10px"
                >
                  <img
                    :src="'/static/images/health/health_point.svg'"
                    style="width: 16px; height: 16px; padding: 8px 5px 2px 5px"
                  />
                  <span
                    style="padding-left: 8px; display: flex; flex-wrap: wrap"
                  >
                    <span
                      class="item-label"
                      style="
                        display: flex;
                        font-size: 14px;
                        font-weight: 400;
                        color: #262626;
                        line-height: 22px;
                      "
                      >{{ item.label }}：</span
                    >
                    <span
                      v-for="ip in item.ipList"
                      :key="ip"
                      class="ip"
                      style="
                        display: flex;
                        font-size: 14px;
                        font-weight: 400;
                        color: #262626;
                        line-height: 22px;
                        height: 24px;
                        background: #f4f4f5;
                        border-radius: 4px 4px 4px 4px;
                        opacity: 1;
                        border: 1px solid #e9e9eb;
                        margin-right: 4px;
                        margin-bottom: 10px;
                        padding: 1px 8px 1px 8px;
                      "
                      >{{ ip }}</span
                    >
                  </span>
                </div>
              </div>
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
              <div
                class="score_100_font"
                style="
                  display: flex;
                  height: 24px;
                  font-size: 16px;
                  color: #262626;
                  line-height: 24px;
                "
              >
                当前网络环境健康
              </div>
            </div>
            <div
              class="report-end"
              style="
                min-height: 200px;
                display: flex;
                flex-direction: column;
                align-items: center;
              "
            >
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
                style="
                  display: flex;
                  height: 22px;
                  font-size: 14px;
                  font-weight: 400;
                  color: #262626;
                  line-height: 22px;
                "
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
                style="
                  display: flex;
                  height: 22px;
                  font-size: 14px;
                  font-weight: 400;
                  color: #262626;
                  line-height: 22px;
                "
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
.outer-line {
  position: relative;
  border-radius: 5px;
  min-width: 1302px;
  max-width: 1302px;
  height: fit-content;
}
</style>
