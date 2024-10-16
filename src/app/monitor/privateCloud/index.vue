<template>
  <div class="container privateCloud-container">
    <div class="main-wrapper">
      <div class="main-content">
        <p class="examine-score-remark">
          <i class="el-icon-info remark-icon"></i
          >考核核算说明：总分值5分，使用率低于20%每降低1%扣1分；使用率高于80%每增加1%扣1分；连续一个月对私有云后台误操作记录的本项不得分。私有云资源使用率：私有云实际使用资源
          / 私有云总资源 * 100%
        </p>
        <hite-static-table ref="table" :config="tableConfig" :value="page">
          <template v-slot:row="scope">
            <template
              v-if="
                ['cpu', 'mem', 'systemDisk', 'dataDisk'].includes(
                  scope.column.name
                )
              "
            >
              <a
                v-if="__isNotEmpty(scope.row[scope.column.name])"
                @click="
                  openLineChartDialog({ row: scope.row, column: scope.column })
                "
                style="color: #18afff"
              >
                {{ scope.row[scope.column.name] }}
              </a>
              <span v-else>--</span>
            </template>
          </template>
        </hite-static-table>
        <div class="examine-score">
          <h4>
            考核得分：<span class="examine-score-value">{{ score }}</span
            >分
          </h4>
        </div>

        <hite-row class="chart-row" v-if="chartsConfig.length > 0">
          <hite-col
            v-for="config in chartsConfig"
            :key="config.resourceType + config.name"
            :span="12"
          >
            <div class="line-chart-wrapper">
              <LineChart
                :resourceType="config.resourceType"
                :name="config.name"
                :title="config.title"
              />
            </div>
          </hite-col>
        </hite-row>
      </div>
    </div>
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss">
.privateCloud-container {
  .main-wrapper {
    display: block;
    overflow: auto;
    padding-bottom: 8px;
  }
  .main-content {
    .static-table-container {
      height: fit-content;
    }
  }
  .examine-score-remark {
    height: 32px;
    background: rgba(20, 137, 244, 0.1);
    border-radius: 4px 4px 4px 4px;
    color: var(--basic-font-color);
    font-weight: 400;
    font-size: 14px;
    padding-left: 16px;
    padding-right: 30px;
    width: fit-content;
    margin-bottom: 8px;
    .remark-icon {
      color: #39adff;
      font-size: 14px;
      line-height: 32px;
      padding-right: 4px;
    }
  }
  .examine-score {
    font-weight: 600;
    font-size: 14px;
    height: 36px;
    color: var(--basic-font-color);
    border: 1px solid var(--static-table-wrapper-border-color);
    border-top: 0 none;
    padding-left: 12px;
    padding-right: 12px;
    h4 {
      margin: 0;
      line-height: 35px;
    }
  }
}
.line-chart-wrapper {
  padding-top: 8px;
  padding-right: 5px;
}
.chart-row {
  margin-right: -5px;
}
</style>
