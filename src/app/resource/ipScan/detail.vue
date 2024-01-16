<template>
  <div class="container">
    <div class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button type="primary" @click="goBack">返回</hite-button>
        <hite-button type="primary" @click="cover">覆盖</hite-button>
        <hite-button type="primary" @click="moveAllToWhiteList"
          >全部加入白名单</hite-button
        >
        <hite-button
          type="primary"
          @click="stop"
          v-if="form.status == 'processing'"
          >终止扫描</hite-button
        >
      </div>
      <div class="main-content">
        <hite-collapse>
          <hite-form ref="form" label-width="120px">
            <hite-collapse-item title="基本信息" name="1">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="扫描记录">
                      <hite-input v-model="form.label" disabled />
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="开始时间">
                      <hite-show-time v-model="form.startTime"></hite-show-time>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item
                      label="发现进度"
                      class="el-form-item-progress"
                    >
                      <hite-progress
                        :stroke-width="22"
                        :percentage="form.progress"
                        :format="format"
                      ></hite-progress>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="结束时间">
                      <hite-show-time
                        v-model="form.endTime"
                        style="float: left"
                      ></hite-show-time>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main>
            </hite-collapse-item>
            <hite-collapse-item title="扫描信息" name="2">
              <div class="scan-info-table-wrapper">
                <hite-main-table
                  ref="scanInfoTable"
                  v-model="tableConfig"
                  :page="page"
                  @load="queryScanResultById"
                >
                  <template #headers>
                    <hite-button type="primary" @click="moveToWhiteList"
                      >加入白名单</hite-button
                    >
                  </template>
                  <template v-slot:row="data">
                    <template v-if="data.column.name == 'status'">
                      <div
                        :class="
                          data.row.status === 'normal'
                            ? 'green-column'
                            : 'red-column'
                        "
                      >
                        <hite-enum
                          :value="data.row.status"
                          :enum="'ip_manager_status'"
                        ></hite-enum>
                      </div>
                    </template>
                  </template>
                  <template v-slot:expand="expand">
                    <hite-static-table
                      ref="childTable"
                      :config="childTableConfig"
                      :value="expand.row.portList"
                      no-hover
                    />
                  </template>
                </hite-main-table>
              </div>
            </hite-collapse-item>
          </hite-form>
        </hite-collapse>
      </div>
    </div>
    <hite-beeper
      v-if="this.form.status === 'processing'"
      :id="'ip_scan_detail_' + $route.params.id"
      type="websocket"
      topics="ip_scan"
      @beep="refresh"
    ></hite-beeper>
    <hite-beeper
      :id="'ip_scan_detail_' + $route.params.id"
      v-if="this.form.status === 'processing'"
      :type="'timer'"
      :timeout="1"
      @beep="refreshCost"
    ></hite-beeper>
  </div>
</template>

<script src="./detail.js"></script>

<style lang="scss" scoped>
::v-deep {
  .hite-progress {
    .el-progress-bar {
      .el-progress-bar__outer {
        height: 22px !important;
        background-color: var(
          --discoveryRecord-detail-progress-outer-bg
        ) !important;
        .el-progress-bar__inner {
          height: 22px !important;
        }
      }
    }
    .el-progress__text {
      top: 50%;
      transform: translate(-50%, -50%);
      color: var(--basic-font-color) !important;
      font-size: 12px;
    }
  }
  .el-form-item-progress {
    .el-form-item__content {
      height: 32px;
      display: flex;
      align-items: center;
    }
  }

  .main-table-container {
    margin: 8px 8px 0;
  }
  .static-table-container
    .static-table-wrapper
    .el-table__expanded-cell[class*="cell"] {
    padding: 8px 8px 8px 49px;
    & > div {
      border: none;
    }
  }
  .main-table-container .table-content {
    border-bottom: none;
  }
}
</style>
