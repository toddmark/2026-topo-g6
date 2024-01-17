<template>
  <div class="container health-view-report-container" v-loading="loading">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button type="primary" @click="goBack">返回</hite-button>
        <hite-button type="primary" @click="exportPdf">导出为PDF</hite-button>
<!--        <hite-button type="primary" @click="exportWord">导出为Word</hite-button>-->
      </div>
      <div class="main-content" style="display: flex;flex-direction: column;align-content: center;flex-wrap: wrap">
        <div class="outer-line" style="display: flex;flex-direction: column;">
        <div class="health-view-report-content" ref="healthViewReportContent" style="display: flex;flex-direction: column;">
          <div class="report-header" style="display: flex;flex-direction: row;">
            <div class="report-score-chart" ref="reportScoreChart" style="display: flex;">

            </div>
            <div class="report-title-container" style="display: flex;flex-direction: column;flex-grow: 1">
              <div class="report-title-up" style="display: flex;flex-direction: column;">
                <div class="report-title" style="display: flex;">
                  {{ report.title }}
                </div>
                <div class="report-time" style="display: flex;">
                  生成时间: {{ __formatTime(report.reportTime, "YYYY-MM-DD HH:mm:ss") }}
                </div>
              </div>
              <div class="report-title-down" style="display: flex;flex-direction: column;">
                <div style="display: flex;flex-direction: row;">
                  <div class="report-score" style="display: flex;">
                    当前网络环境体检得分：
                  </div>
                  <div class="report-score-big" style="display: flex;" :class="scoreColor()">
                    {{report.score}}
                  </div>
                </div>
                <div class="report-count" style="display: flex;">
                  共扫描了 {{report.deviceCount}} 台设备，有&nbsp;<span class="low-score">{{reportComputed.issueCount}}</span>&nbsp;个问题需要处理，建议您关注。
                </div>
              </div>

            </div>
          </div>
          <div class="report-summary" style="display: flex;align-items: center;">
            <div class="report-summary-text" style="flex-grow: 1" v-if="reportComputed.issueCount>0">待评估检测项 <span class="report-summary-text-issue">({{reportComputed.issueCount}})</span></div>
            <div class="report-summary-line" style="flex-grow: 9999"></div>
          </div>
          <div class="report-details" v-if="reportComputed.issueCount>0" style="display: flex;flex-direction: column;">
            <div v-for="category in report.categoryList" :key="category.name" v-if="category.itemList && category.itemList.length" class="report-detail" style="display: flex;flex-direction: column;" >
              <div class="category" style="display: flex; align-items: center;">
                <img :src="'/static/images/health/health_'+category.name+'.svg'" style="width: 16px; height: 16px;" />
                <span class="category-label">{{category.description}}</span>
              </div>
              <div v-for="item in category.itemList" :key="item.name" v-if="item.ipList && item.ipList.length" class="item" style="display: flex;flex-wrap: wrap;">
                <span class="item-icon" style="display: flex;"></span>
                <span class="item-label" style="display: flex;">{{item.label}}：</span>
                <span v-for="ip in item.ipList" :key="ip" class="ip" style="display: flex;">{{ip}}</span>
              </div>
            </div>
          </div>
          <div class="report-details" v-if="reportComputed.issueCount===0" style="display: flex;flex-direction: column;align-items: center;">
            <img src="/static/images/health_100.svg"  style="width: 800px; height: 320px; display: flex;" />
            <div class="score_100_font" style="display: flex;">当前网络环境健康</div>
          </div>
          <div class="report-end">
          </div>
        </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script src="./reportView.js">
</script>

<style lang="scss" scoped>
.outer-line{
  position: relative;
  border-radius: 5px;
  border: 1px solid var(--basic-border-color);
  min-width: 1302px;
  max-width: 1302px;
  height: fit-content;
}

.health-view-report-content {
  position: relative;
  margin-left: 0;
  padding: 5px 50px 5px 50px;
  min-width: 1300px;
  max-width: 1300px;
  height: fit-content;
  border-radius: 5px;
  background: #FFFFFF;
  color: #2C3140;

  .high-score {
    color: #52BC47
  }
  .low-score {
    color: #FC3C3C
  }
  .middle-score {
    color: #bba22a
  }
  .score_100_font{
    height: 24px;
    font-size: 16px;
    color: #262626;
    line-height: 24px;
  }

  .report-score-chart {
    width: 412px;
    height: 350px;
  }

  .report-summary-line {
    background-color: rgba(217, 217, 217, 1);
    height: 1px;
    margin: 32px 0 28px 0;
  }
  .report-summary-text {
    margin-right: 10px;
    height: 24px;
    font-size: 20px;
    font-weight: 600;
    color: #262626;
    line-height: 24px;
    .report-summary-text-issue{
      color: #FC3C3C;
    }
  }

  .report-end{
    height: 200px;
  }

  .report-detail{
    background: #FBFBFB;
    border-radius: 4px 4px 4px 4px;
    margin-top: 5px;
    padding: 16px 45px 1px 45px;

    .category{
      padding-bottom: 11px;

      .category-label{
        font-size: 14px;
        font-weight: 600;
        color: #262626;
        line-height: 22px;
      }
    }

    .item{
      padding-bottom: 10px;

      .item-icon{
        background-color: rgba(57, 173, 255, 0.6);
        border-radius: 50%;
        width: 4px;
        height: 4px;
        margin: 5px 4px 4px 5px;
        display: inline-block
      }
      .item-label{
        font-size: 14px;
        font-weight: 400;
        color: #262626;
        line-height: 22px;
      }
      .ip{
        font-size: 14px;
        font-weight: 400;
        color: #262626;
        line-height: 22px;
        height: 24px;
        background: #F4F4F5;
        border-radius: 4px 4px 4px 4px;
        opacity: 1;
        border: 1px solid #E9E9EB;
        margin-left: 4px;
        padding: 1px 8px 1px 8px;
      }
    }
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
