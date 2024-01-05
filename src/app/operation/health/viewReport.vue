<template>
  <div class="container health-view-report-container" v-loading="loading">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button type="primary" @click="goBack">返回</hite-button>
        <hite-button type="primary" @click="exportPdf">导出为PDF</hite-button>
<!--        <hite-button type="primary" @click="exportWord">导出为Word</hite-button>-->
      </div>
      <div class="main-content" style="display: flex;flex-direction: row;">
        <div class="health-view-report-content" ref="healthViewReportContent" style="display: flex;flex-direction: column;">
          <div class="report-header" style="display: flex;flex-direction: row;">
            <div class="report-score-chart" ref="reportScoreChart" style="display: flex;">
              六角形图表
            </div>
            <div class="report-title-container" style="display: flex;flex-direction: column;flex-grow: 1">
              <div class="report-title-up" style="display: flex;flex-direction: column;">
                <div class="report-title" style="display: flex;">
                  {{ report.title }}
                </div>
                <div class="report-time" style="display: flex;">
                  生成时间: {{ report.created }}
                </div>
              </div>
              <div class="report-title-down" style="display: flex;flex-direction: column;">
                <div style="display: flex;flex-direction: row;">
                  <div class="report-score" style="display: flex;">
                    当前网络环境体检得分：
                  </div>
                  <div class="report-score-big" style="display: flex;">
                    {{report.score}}
                  </div>
                </div>
                <div class="report-count" style="display: flex;">
                  共扫描了 {{report.resourceCount}} 台设备，有&nbsp;<span style="color:#FC3C3C">{{report.issueCount}}</span>&nbsp;个问题需要处理，建议您关注。
                </div>
              </div>

            </div>
          </div>
          <div class="report-summary">

          </div>
          <div class="report-details">

          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script src="./viewReport.js">
</script>

<style lang="scss" scoped>
.health-view-report-content {
  position: relative;
  margin-left: 0;
  padding: 5px 50px 5px 50px;
  min-width: 1300px;
  box-shadow: var(--knowledge-search-box-shadow);
  border-radius: 5px;
  border: 1px solid var(--basic-border-color);

  .report-score-chart {
    width: 412px;
    height: 350px;
  }

  .report-title-container {
    .report-title-up {
      margin-top: 70px;
      padding-left: 30px;
      padding-top: 4px;

      .report-title {
        height: 40px;
        font-size: 24px;
        font-weight: 600;
        color: #262626;
        line-height: 40px;
      }

      .report-time {
        height: 24px;
        font-size: 16px;
        font-weight: 400;
        color: #262626;
        line-height: 24px;
      }
    }
  }

  .report-title-down {
    margin-top: 30px;
    padding-top: 4px;
    padding-left: 30px;
    height: 112px;
    background: #FBFBFB;
    border-radius: 4px 4px 4px 4px;
    opacity: 1;

    .report-score {
      margin-top: 29px;
      height: 24px;
      font-size: 24px;
      font-weight: 600;
      color: #262626;
      line-height: 24px;
    }

    .report-score-big {
      width: 65px;
      height: 64px;
      font-size: 56px;
      font-weight: 600;
      color: #52BC47;
      line-height: 64px;
    }

    .report-count {
      height: 24px;
      font-size: 16px;
      font-weight: 400;
      color: #262626;
      line-height: 24px;
    }
  }
}
</style>
