<template>
  <div class="container alarmHistoryPage-container">
    <left-right-template :leftWidth="250" height="100%" mode="switch">
      <div slot="leftside" class="leftsideBody">
        <div class="tree-wrapper">
          <hite-tree
            class="filter-tree"
            :data="treeData"
            :props="defaultProps"
            :highlight-current="true"
            :expand-on-click-node="false"
            node-key="id"
            default-expand-all
            :render-content="renderContent"
            @node-click="nodeClick"
            ref="tree">
          </hite-tree>
        </div>
      </div>
      <div slot="rightside" class="rightsideBody">
        <div class="right-flexible-wrapper">
          <hite-main-table ref="table" :config="whichTable[currTreeType]" v-if="showTable" :page="page" @load="loadPage">
            <template #headers>
              <hite-button @click="exportAlarm" v-if="currTreeType == 'perf' && currTreeId > 0">导出</hite-button>
              <div v-if="Object.keys(queryCondition).length > 0" class="alert-display">
                <div class="alert-display-text">
                  <i class="el-icon-info"></i>
                  <div class="alert-display-word">
                    <span>固定查询条件&nbsp;</span>
                    <hite-tooltip effect="dark" :content="queryConditionText" :disabled="queryConditionText == null || queryConditionText == ''" placement="top-start">
                      <span class="query-condition-wrapper" v-html="queryConditionText">
                      </span>
                    </hite-tooltip>
                  </div>
                </div>
              </div>
            </template>
            <template v-slot:row="data">
              <alarm-label v-if="data.column.name === 'alarmLevel'" :value="data.row.alarmLevel"></alarm-label>
              <template v-if="data.column.name === 'theme'">
                {{ data.row.alarmValue != null && data.row.alarmValue != '' && JSON.parse(data.row.alarmValue).label }}
              </template>
              <template v-if="data.column.name === 'indicatorLabel'">
                {{ data.row.indicatorKey + data.row.indicatorLabel }}
              </template>
              <template v-if="data.column.name == 'resourceLabel'">
                <a
                  v-if="data.row.alarmType === 'trap'"
                  style="color:#18AFFF"
                  @click="() => handleTrapResourceClick(data)"
                >
                  {{ data.row.resourceLabel }}
                </a>
                <a
                  v-else
                  @click="data.row.recoverReason != 'RESOURCE_DELETED'? $toPage({name: 'performanceDetail', params:{meta: data.row.resourceClass, template: 'resource', id: data.row.resourceId}}): clickTip('资源已删除')"
                  style="color:#18AFFF">
                  {{ data.row.resourceLabel}}
                </a>
              </template>
              <template v-if="data.column.name == 'detectorLabel'">
                <a
                    @click="data.row.recoverReason != 'DETECTOR_DELETED'? $toPage({name: 'trapSettingDetail', params:{id: data.row.detectorId}}): clickTip('规则已删除')"
                    style="color:#18AFFF"
                    v-if="data.row.alarmType === 'trap'"
                    >
                    {{ data.row.detectorLabel}}
                  </a>
                  <a
                    @click="data.row.recoverReason != 'DETECTOR_DELETED'? $toPage({name: 'syslogSettingEdit', params:{id: data.row.detectorId}}): clickTip('规则已删除')"
                    style="color:#18AFFF"
                    v-else-if="data.row.alarmType === 'syslog'"
                    >
                    {{ data.row.detectorLabel}}
                  </a>
                  <a
                    @click="data.row.recoverReason != 'DETECTOR_DELETED'? $toPage({name: 'alarmRuleDetail', params:{id: data.row.detectorId}}): clickTip('规则已删除')"
                    style="color:#18AFFF"
                    v-else
                    >
                    {{ data.row.detectorLabel}}
                  </a>
              </template>
              <hite-enum
                v-if="data.column.name === 'confirmStatus'"
                :style="'color: ' + getConfirmStatusColor(data.row.confirmStatus)"
                :value="data.row.confirmStatus"
                enum="alarm_confirm_status"
              ></hite-enum>
            </template>
          </hite-main-table>
        </div>
      </div>
    </left-right-template>
    <hite-dialog title="留言" :visible.sync="dialogConfirmVisible" width="30%" @close="dialogConfirmVisible = false">
      <hite-form :model="confirmForm" :rules="confirmRules" label-position="right" label-width="80px" ref="confirmForm"
        class="dialog-form">
        <hite-form-item label="留言" prop="confirmInfo">
          <hite-input v-model="confirmForm.confirmInfo" placeholder="请输入" type="textarea" maxlength="1000" :rows="4"></hite-input>
        </hite-form-item>
        <hite-form-item label="上传文件" prop="fileCode" style="margin-bottom: 3px;">
          <a style="color:#46A0FC; line-height: 32px;" @click="uploadFile">点击上传</a>
          <form ref="fileform" style="display: none;">
            <input type="file" ref="fileInput" @change="fileChange" />
          </form>
          <div class="file-list" v-if="confirmForm.fileCode != null && confirmForm.fileCode != ''">
            <i class="el-icon-document"></i>
            <span>{{ confirmForm.fileName }}</span>
            <i class="file-success iconfont">&#xe63a;</i>
            <i class="file-remove iconfont" @click="removeFile">&#xe62f;</i>
          </div>
        </hite-form-item>   
      </hite-form>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="dialogConfirmVisible = false">取消</hite-button>
        <hite-button @click="confirmAlarm">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-beeper v-if="isBeeper" type="timer" :timeout="1" @beep="refreshDuration"></hite-beeper>
  </div>
</template>

<script src="./alarmHistoryPage.js">
</script>

<style lang="scss" scoped>
  .alarmHistoryPage-container {
    .file-list {
      float: right;
      height: 32px;
      line-height: 32px;
      margin-right: 5px;
      .file-success, .file-remove {
        font-size: 12px;
      }
      .file-success {
        display: inline-block;
        color: #52BC47;
      }
      .file-remove {
        display: none;
        color: #606266;
        cursor: pointer;
      }
      &:hover {
        .file-success {
          display: none;
        }
        .file-remove {
          display: inline-block;
        }
      }
    }
    .right-flexible-wrapper {
      ::v-deep .main-table-container {
        .btn-group {
          display: flex;
          align-items: center;
          white-space: nowrap;
          .header-wrapper {
            flex: 1;
            white-space: nowrap;
            overflow: hidden;
          }
        }
      }

    }
    .alert-display {
      padding: 5px 16px;
      background: rgba(20, 137, 244, 0.1);
      border-radius: 4px;
      opacity: 1;
      margin-left: 8px;

      .alert-display-text {
        display: flex;
        font-size: 0;
        font-weight: 400;
        color: var(--basic-font-color);
        line-height: 22px;

        .el-icon-info {
          color: #39ADFF;
          font-size: 14px;
          margin-top: 4px;
          margin-right: 4px;
        }

        .alert-display-word {
          flex: 1;
          overflow: hidden;
          font-size: 14px;
          display: flex;
          .query-condition-wrapper {
            flex: 1;
            overflow: hidden; 
            white-space: nowrap;
            text-overflow: ellipsis;
          }
        }
      }
    }
  }
</style>
