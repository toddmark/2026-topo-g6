<template>
  <div class="container analysisResultDetail-container">
    <section class="main-collapse-wrapper" ref="topoContainer">
      <div class="btns-wrapper">
        <hite-button @click="goback">返回</hite-button>
      </div>
      <section class="main-content" style="overflow: hidden;">
        <hite-form
          :model="form"
          label-position="right"
          label-width="120px"
          ref="form"
          class="content-form"
          style="height: 100%"
        >
          <hite-collapse v-model="collapseValue" style="display: flex; flex-direction: column; height: 100%;">
            <div ref="infos">
              <hite-collapse-item title="基本信息" :name="BASIC_NAME">
                <main class="content">
                  <hite-row>
                    <hite-col :span="12">
                      <hite-form-item label="结果名称" prop="label">
                        <hite-input v-model="form.label" readonly></hite-input>
                      </hite-form-item>
                    </hite-col>
                    <hite-col :span="12">
                      <hite-form-item label="告警名称" prop="label">
                        <hite-input v-model="form.sourceLabel" :readonly="true" class="router-input" @click.native="goAlarmDetail"></hite-input>
                      </hite-form-item>
                    </hite-col>
                    <hite-col :span="12">
                      <hite-form-item label="来源" prop="source">
                        <hite-select v-model="form.type" enum="fa_pkg_type" disabled></hite-select>
                      </hite-form-item>
                    </hite-col>
                    <hite-col :span="12">
                      <hite-form-item label="执行状态">
                        <hite-enum :value="form.state" enum="fa_report_state" style="line-height: 32px;" :style="getExecStatusColor(form.state)"/>
                      </hite-form-item>
                    </hite-col>
                    <hite-col :span="12">
                      <hite-form-item label="触发时间" prop="beginTime">
                        <hite-input :value="formatterTime(form.beginTime)" readonly="readonly"></hite-input>
                      </hite-form-item>
                    </hite-col>
                    <hite-col :span="12">
                      <hite-form-item label="完成时间" prop="endTime">
                        <hite-input :value="form.endTime? formatterTime(form.endTime): ''" readonly="readonly"></hite-input>
                      </hite-form-item>
                    </hite-col>
                    <hite-col :span="12">
                      <hite-form-item label="耗时" prop="costTime">
                        <hite-input :value="form.costTime != null && form.costTime !== ''? __formatDiff(form.costTime): ''" readonly="readonly"></hite-input>
                      </hite-form-item>
                    </hite-col>
                  </hite-row>
                </main>
              </hite-collapse-item>
              <hite-collapse-item :name="ANALYSIS_RESULT_NAME" class="flex-collapse-item anal-result-collapse" ref="discoverCollapse">
                <template slot="title">
                  <div class="analysis-result-header" @click="clickDiscoverHeader">
                    <div class="analysis-result-header-text">分析结果</div>
                    <div class="analysis-result-header-btns" @click.stop.prevent>
                      <i
                        v-if="discoverInfoZoom"
                        class="iconfont zoom"
                        title="缩小"
                        @click="zoomOut"
                      >
                        &#xe6ac;
                      </i>
                      <i
                        v-else
                        class="iconfont zoom"
                        title="放大"
                        @click="zoom"
                      >
                        &#xe6ab;
                      </i>
                    </div>
                  </div>
                </template>
                <main class="content" style="position: relative; height: 100%; padding: 4px 4px 0px 4px;">
                  <Tool
                    v-if="
                      form.state === 'SUCCESS' && selectedTab === 'analysisResult'
                    "
                    class="tool-wrapper"
                    @toolClick="toolClick"
                  />
                  <el-tabs v-model="selectedTab" type="card" class="analysis-result-tabs">
                    <el-tab-pane label="分析结果" name="analysisResult" v-if="form.state === 'SUCCESS'">
                      <div class="mount-node-wrapper" ref="g6ContainerWrapper">
                        <div v-hite-keep-size ref="g6Container" key="3" class="mount-node"></div>
                        <div
                          v-show="ifShowMinimap"
                          id="minimap"
                          class="minimap"
                          ref="minimapDom"
                        ></div>
                      </div>
                    </el-tab-pane>
                    <el-tab-pane label="分析日志" name="executeLog" lazy>
                      <div class="execute-log"
                        :style="$$theme == 'dark' ? { 'background-color': '#171717' } : {}">
                        <hite-scroll-box is-scroll-bottom>
                          <div
                            class="execute-log-message" style="width: 100%; padding-left:8px; padding-top:8px;">
                            <span style="overflow-wrap: break-word;
                              font-size: 14px; text-align: left; line-height: 22px;">
                              <template v-for="(message, index) in form.logs">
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
            </div>
          </hite-collapse>
        </hite-form>
      </section>
    </section>
    <indicatorTable ref="indicatorTable"/>
    <countTable ref="countTable"/>
    <LinkageDialog ref="linkageDialog" :formId="form.id"/>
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
      height: 100%;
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
    ::v-deep .flex-collapse-item {
      flex: 1;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      .el-collapse-item__wrap {
        flex: 1;
        .el-collapse-item__content {
          height: 100%;
        }
      }
    }
    .tool-wrapper {
      position: absolute;
      right: 4px;
      top: 0;
      height: 36px;
      cursor: pointer;
      z-index: 999;
    }
    .mount-node-wrapper {
      width: 100%;
      height: 100%;
      &:fullscreen {
        background-color: #ffff;
      }
      .mount-node {
        position: relative;
        height: 100%;
        background-size: cover;
        background-position: center;
        background-repeat: no-repeat;
        ::v-deep {
          & > canvas {
            width: 100% !important;
            height: 100% !important;
          }
        }
      }
      .minimap {
        position: absolute;
        right: 8px;
        bottom: 8px;
        border: 1px solid #e2e2e2;
        background: var(--basic-bg-color);
      }
    }
  }

  ::v-deep {
    .anal-result-collapse {
      height: calc(100vh - 366px);
      display: flex;
      flex-direction: column;
      .el-collapse-item__wrap {
        flex: 1;
        padding: 8px 8px 0;
        .el-tabs__header {
          margin-bottom: 0;
        }
        .el-tabs__content {
          border: 1px solid var(--basic-border-color);
          border-top: none;
        }
        .el-collapse-item__content {
          height: 100%;
          .el-tabs {
            height: 100% !important;
            display: flex;
            flex-direction: column;
            &.el-tabs--top.el-tabs--card > .el-tabs__header .el-tabs__item {
              min-width: 80px;
            }
            .el-tabs__content {
              flex: 1;
              .el-tab-pane {
                height: 100%;
                .left-right-template-container {
                  height: 100%;
                  .template_resize_container {
                    height: 100%;
                    .left-flexible-wrapper {
                      max-height: unset !important;
                    }
                    .form-wrapper {
                      height: 100%;
                      .main-table-container {
                        height: 100% !important;
                      }
                    }
                  }
                }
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
      }
    }
    & > .hite-collapse {
      padding: 8px;
      & > .anal-result-collapse {
        height: 100% !important;
        .el-collapse-item__header {
          .el-collapse-item__arrow {
            display: none;
          }
        }
      }
    }
  }

  .analysis-result-header {
    flex: 1;
    display: flex;
    justify-content: space-between;
    .analysis-result-header-btns {
      font-weight: 400;
      user-select: none;
      .zoom {
        color: #C0C4CC;
        font-size: 12px;
        &:hover {
          color: #39adff;
        }
      }
      padding-right: 8px;
    }
  }
</style>
