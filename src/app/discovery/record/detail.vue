<template>
  <div class="container">
    <div class="main-collapse-wrapper">
      <div class="btns-wrapper" v-if="mode !== 'component'">
        <hite-button @click="goBack">返回</hite-button>
        <hite-button
          v-permission="['resource:discoveryRecord:stop']"
          @click="stop"
          v-if="record.status == 'processing' || record.status == 'wait'"
          >终止发现</hite-button
        >
      </div>
      <div class="main-content">
        <hite-collapse v-model="collapseValue" class="record-collapse">
          <hite-form ref="form" label-width="120px" class="record-form">
            <div ref="infos" class="record-infos">
              <hite-collapse-item title="基本信息" :name="BASIC_NAME" v-if="record.id != null">
                <main class="content">
                  <hite-row>
                    <hite-col :span="12">
                      <hite-form-item label="结果名称">
                        <hite-input v-model="record.name" disabled />
                      </hite-form-item>
                    </hite-col>
                    <hite-col :span="12">
                      <hite-form-item label="规则名称">
                        <div :title="record.planName" @click="discParamsDlCfg.visible = true">
                          <hite-input class="anchor-ipt" v-model="record.planName" readonly />
                        </div>
                      </hite-form-item>
                    </hite-col>
                  </hite-row>
                  <hite-row>
                    <hite-col :span="12">
                      <hite-form-item label="执行人">
                        <el-input v-model="record.operator" disabled></el-input>
                      </hite-form-item>
                    </hite-col>
                    <hite-col :span="12">
                      <hite-form-item label="开始时间">
                        <hite-show-time v-model="record.startTime"></hite-show-time>
                      </hite-form-item>
                    </hite-col>
                  </hite-row>
                  <hite-row>
                    <hite-col :span="12">
                      <hite-form-item label="发现进度" class="el-form-item-progress">
                        <hite-progress :stroke-width="22" :percentage="record.progress" :showAnimation="false"
                          :format="format"></hite-progress>
                      </hite-form-item>
                    </hite-col>
                    <hite-col :span="12">
                      <hite-form-item label="结束时间">
                        <hite-show-time v-model="record.endTime" style="float:left"></hite-show-time>
                      </hite-form-item>
                    </hite-col>
                  </hite-row>
                </main>
              </hite-collapse-item>
              <hite-collapse-item :name="DISCOVER_NAME" class="discover-collapse" ref="discoverCollapse">
                <template slot="title">
                  <div class="discover-info-header" @click="clickDiscoverHeader">
                    <div class="discover-info-header-text">发现信息</div>
                    <div v-if="mode === 'router'" class="discover-info-header-btns" @click.stop.prevent>
                      <i
                        v-if="this.discoverInfoZoom"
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
                <el-tabs :value="selectedTab" @tab-click="handleTabClick" type="card" style="height: calc(100vh - 440px);">
                  <el-tab-pane label="执行结果" name="importProgress">
                    <left-right-template :leftWidth="280" height="100%">
                      <div class="leftsideBody" slot="leftside">
                        <div class="left-flexible-wrapper">
                          <hite-tree class="filter-tree" :data="metaTree" :props="treeProps" :highlight-current="true"
                            :expand-on-click-node="false" node-key="metaClass" default-expand-all
                            @current-change="metaChange" ref="tree">
                          </hite-tree>
                        </div>
                      </div>
                      <div class="rightsideBody" slot="rightside">
                        <section class="right-flexible-wrapper">
                          <div class="form-wrapper" v-if="current != null">
                            <hite-main-table ref="table" v-if="tableLoaded" v-model="tableConfig" :page="page"
                              @load="loadPage">
                              <template #headers>
                                <hite-button
                                  :loading="importProgressData.loading"
                                  @click="batchImport"
                                  >入库</hite-button
                                >
                                <div
                                  v-if="importProgressData.showProgress"
                                  class="import-progress"
                                  @click="toImportedLog"
                                >
                                  <i v-if="importProgressData.loading" class="el-icon-loading"></i>
                                  <span v-if="importProgressData.total > 0"
                                    >当前共{{
                                      importProgressData.total
                                    }}个资源执行入库，</span
                                  >
                                  <span
                                    >已成功入库{{
                                      importProgressData.successCount
                                    }}个</span
                                  >
                                </div>
                              </template>
                              <template v-slot:row="scope">
                                <template v-if="scope.column.name == 'label'">
                                  <hite-cell-tooltip
                                    :value="scope.row.label"
                                    :is-link="isDevMode"
                                    @click="openMonacoDialog(scope)"
                                  />
                                </template>
                                <template
                                  v-else-if="scope.column.name === 'ip'"
                                >
                                  <hite-cell-tooltip
                                    :value="formatIps(scope)"
                                  />
                                </template>
                              </template>
                            </hite-main-table>
                          </div>
                        </section>
                      </div>
                    </left-right-template>
                  </el-tab-pane>
                  <el-tab-pane label="执行日志" name="executeLog" lazy>
                    <div class="execute-log"
                      :style="$$theme == 'dark' ? { 'background-color': '#171717' } : {}">
                      <hite-scroll-box is-scroll-bottom>
                        <template slot="suspension-before">
                          <div class="btn-wrapper" title="导出">
                            <el-button
                              class="btn to-top-btn"
                              circle
                              @click="exportExecuteLog"
                            >
                              <i class="iconfont">&#xe6ed;</i>
                            </el-button>
                          </div>
                        </template>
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
                  <el-tab-pane label="入库日志" name="importedLog" lazy>
                    <imported-log ref="importedLog" :recordId="this.id" />
                  </el-tab-pane>
                </el-tabs>
              </hite-collapse-item>
            </div>
          </hite-form>
        </hite-collapse>
      </div>
      <discover-params-dialog
        v-if="discParamsDlCfg.visible"
        :visible="discParamsDlCfg.visible"
        :topoLabel="topoLabel"
        :topoName="topoName"
        :data="record.param"
        :mode="mode"
        :disabled="paramsDlgDisabled"
        :disableMap="disableMap"
        :hideMap="hideMap"
        @close="closeDiscoveryParamsDialog"
      ></discover-params-dialog>
      <monaco-editor-dialog
        v-if="monacoEditorConfig.visible"
        :visible="monacoEditorConfig.visible"
        :title="monacoEditorConfig.title"
        :text="monacoEditorConfig.text"
        @close="closeMonacoDialog"
      ></monaco-editor-dialog>
    </div>
    <hite-beeper :id="'discovery_record_' + id" v-if="['processing', 'wait'].includes(this.record.status)" :topics="topic"
      @beep="refresh"></hite-beeper>
    <hite-beeper :id="'discovery_timmer_server' + id" v-if="this.record.status === 'processing'" :type="'timer'"
      :timeout="processingTimeout" @beep="refreshServertime"></hite-beeper>

    <hite-beeper
      v-if="isShowRefreshTimer"
      :id="'discovery_timmer_refresh' + id"
      :timeout="60"
      type="timer"
      @beep="refresh"
    ></hite-beeper>

      <hite-beeper :id="'discovery_timmer_' + id" v-if="this.record.status === 'processing'" :type="'timer'"
      :timeout="1" @beep="refreshCost"></hite-beeper>
    <hite-beeper
      v-if="importProgressData.loading && record.status !== 'wait'"
      type="timer"
      :timeout="5"
      @beep="getImportProgress"
    ></hite-beeper>
  </div>
</template>

<script src="./detail.js">
</script>

<style lang="scss" scoped>
::v-deep {
  .hite-progress {
    .el-progress-bar {
      .el-progress-bar__outer {
        height: 22px !important;
        background-color: var(--discoveryRecord-detail-progress-outer-bg) !important;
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
  .import-progress {
    float: left;
    font-size: 14px;
    display: flex;
    align-items: center;
    justify-content: center;
    height: 32px;
    padding: 5px 10px;
    margin-left: 4px;
    background: var(--discoveryRecord-detail-progress-import-tip-bg);
    color: var(--basic-font-color);
    border-radius: 4px;
    cursor: pointer;
    .el-icon-loading {
      font-size: 16px;
      margin-right: 4px;
    }
  }

  .anchor-ipt {
    .el-input__inner[readonly] {
      color: #18AFFF;
      cursor: pointer;
    }
  }
}

.discover-info-tabs {
  background: var(--basic-bg-color);
}

.container {
  ::v-deep {
    .discover-collapse {
      overflow: hidden;
      flex: 1;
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
      & > .discover-collapse {
        height: 100% !important;
        .el-collapse-item__header {
          .el-collapse-item__arrow {
            display: none;
          }
        }
      }
    }
  }
}

.record-collapse {
  height: 100%;
  .record-form {
    height: 100%;
    .record-infos {
      height: 100%;
      display: flex;
      flex-direction: column;
    }
  }
}

.discover-info-header {
  flex: 1;
  display: flex;
  justify-content: space-between;
  .discover-info-header-btns {
    font-weight: 400;
    user-select: none;
    .zoom {
      color: #D9D9D9;
      font-size: 12px;
      &:hover {
        color: #39adff;
      }
    }
    padding-right: 8px;
  }
}
</style>
