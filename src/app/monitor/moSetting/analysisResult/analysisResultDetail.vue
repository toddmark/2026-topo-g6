<template>
  <div class="container analysisResultDetail-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button @click="goback">返回</hite-button>
      </div>
      <section class="main-content">
        <hite-form
          :model="form"
          label-position="right"
          label-width="120px"
          ref="form"
          class="content-form"
        >
          <hite-collapse>
            <hite-collapse-item title="基本信息" name="1">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="结果名称" prop="label">
                      <hite-input v-model="form.label" readonly></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="告警名称" prop="label">
                      <hite-input v-model="form.alarmLabel" :readonly="true" class="router-input" @click.native="goAlarmDetail"></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="来源" prop="source">
                      <hite-input v-model="form.source" readonly></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="执行状态">
                      <el-input :value="form.status" :class="form.status === 1? 'green-column': 'gray-column'" readonly></el-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="触发时间" prop="triggerTime">
                      <hite-input :value="formatterTime(form.triggerTime)" readonly="readonly"></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="完成时间" prop="endTime">
                      <hite-input :value="formatterTime(form.endTime)" readonly="readonly"></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="耗时" prop="duration">
                      <hite-input :value="__formatDiff(this.form.duration * 1000)" readonly="readonly"></hite-input>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main>
            </hite-collapse-item>
            <hite-collapse-item title="分析结果" name="2">
              <main class="content">
                <el-tabs v-model="selectedTab" @tab-click="handleTabClick" type="card" class="analysis-result-tabs" style="height: calc(100vh - 440px);">
                  <el-tab-pane label="分析结果" name="analysisResult">
                    <div ref="g6Container" key="3" style="display: flex; justify-content: flex-start; align-items: center; width: 100%; height: 100%; min-height: 400px; overflow: hidden; position: absolute; left: 0px; top: 0px;"></div>
                  </el-tab-pane>
                  <el-tab-pane label="分析日志" name="executeLog" lazy>
                    <div class="execute-log"
                      :style="$$theme == 'dark' ? { 'background-color': '#171717' } : {}">
                      <hite-scroll-box is-scroll-bottom>
                        <div
                          class="execute-log-message" style="width: 100%; padding-left:8px; padding-top:8px;">
                          <span style="overflow-wrap: break-word;
                            font-size: 14px; text-align: left; line-height: 22px;">
                            <template v-for="(message, index) in messages">
                              <span :style="$$theme == 'dark' ? { 'color': '#FFFFFF' } : {}" :key="index">{{
                                __formatTime(message.time) }}: {{ message.message }}<br /></span>
                            </template>
                          </span>
                          <div id="message_end" style="height: 1px;"></div>
                        </div>
                      </hite-scroll-box>
                    </div>
                  </el-tab-pane>
                </el-tabs>
              </main>
            </hite-collapse-item>
          </hite-collapse>
        </hite-form>
      </section>
      <el-button type="primary" @click="testIndicatorTable">测试指标项弹窗</el-button>
      <indicatorTable ref="indicatorTable" />
    </section>
  </div>
</template>

<script src="./analysisResultDetail.js">

</script>

<style lang="scss" scoped>
  .analysisResultDetail-container {
    ::v-deep .router-input {
      .el-input__inner {
        color: #18AFFF;
        cursor: pointer;
      }
    }
    ::v-deep .analysis-result-tabs {
      display: flex;
      flex-direction: column;
      &.el-tabs--top.el-tabs--card > .el-tabs__header .el-tabs__item {
        min-width: 80px;
      }
      .el-tabs__header {
        margin-bottom: 0;
      }
      .el-tabs__content {
        flex: 1;
        border: 1px solid var(--basic-border-color);
        border-top: none;
        .el-tab-pane {
          height: 100%;
          .execute-log {
            height: 100%;
            .execute-log-message {
              height: 100%;
              padding-left: 8px;
              margin: 0 !important;
            }
          }
        }
      }
    }
  }
</style>
