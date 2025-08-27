<template>
  <div class="container alarm-container">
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
            :render-content="renderContent"
            :default-expanded-keys="defaultExpandedKeys"
            @node-click="nodeClick"
            @node-expand="nodeExpand"
            @node-collapse="nodeCollapse"
            ref="tree">
          </hite-tree>
        </div>
      </div>
      <div slot="rightside" class="rightsideBody" v-loading="tableLoading">
        <div class="right-flexible-wrapper">
          <hite-main-table ref="table" :config="whichTable[currTreeType]" v-if="showTable" :page="page" @load="loadPage">
            <template #headers>
              <hite-button key="batchCfmBtn" @click="batchEnsureAlarm" v-if="(currTreeId < 0 || (currTreeId > 0 && currTreeId % 2 == 1)) && $hasPermission('monitor:alarm:recover')">恢复</hite-button>
              <hite-button key="perfExportBtn" @click="exportAlarm" v-if="$$hiteConfig.alarm.config.perfExport" :loading="isExport">导出</hite-button>
              <hite-button key="fullExportBtn" @click="fullExportAlarm" v-if="$$hiteConfig.alarm.config.fullExport">导出</hite-button>
              <hite-button key="backupBtn" @click="openTrapBackupList" v-if="currTreeType == 'trap' && currTreeId < 0 && $$hiteConfig.alarm.config.trapBackupExport">备份告警</hite-button>
              <hite-button key="delayBtn" @click="openDelayAlarm" v-if="currTreeType !== 'storm' && (currTreeId < 0 || (currTreeId > 0 && currTreeId % 2 == 1)) && hasDelayAlarm">延迟告警</hite-button>
              <hite-button key="allRecoverBtn" @click="allRecover" v-if="(currTreeId > 0 && currTreeId % 2 == 1) && selectAlarmCount > 0 && $hasPermission('monitor:alarm:recover')">全部恢复</hite-button>
              <hite-button v-if="isSelectHistoryNode" key="batchDelBtn" @click="batchDel">删除</hite-button>
              <hite-button v-if="isSelectHistoryNode" key="delAllBtn" :loading="delBtnLoading" @click="delAll">清空</hite-button>
            </template>
            <template v-slot:row="data">
              <alarm-label v-if="data.column.name === 'alarmLevel'" :value="data.row.alarmLevel"></alarm-label>
              <template v-if="data.column.name === 'theme'">
                <hite-cell-tooltip
                  :value="
                    data.row.alarmValue != null &&
                    data.row.alarmValue != '' &&
                    JSON.parse(data.row.alarmValue).label
                  "
                />
              </template>
              <template v-if="data.column.name === 'indicatorLabel'">
                <hite-cell-tooltip
                  :value="
                    (data.row.indicatorKey != null &&
                    data.row.indicatorKey !== ''
                      ? data.row.indicatorKey.split(':').slice(1).join(':')
                      : '') + data.row.indicatorLabel
                  "
                />
              </template>
              <template v-if="data.column.name == 'resourceLabel'">
                <hite-cell-tooltip
                  v-if="data.row.alarmType === 'trap'"
                  :value="data.row.resourceLabel"
                  is-link
                  @click="() => handleTrapResourceClick(data)"
                />
                <hite-cell-tooltip
                  v-else
                  :value="data.row.resourceLabel"
                  is-link
                  @click="
                    data.row.recoverReason != 'RESOURCE_DELETED'
                      ? $toPage({
                          name: 'performanceDetail',
                          params: {
                            meta: data.row.resourceClass,
                            template: 'resource',
                            id: data.row.resourceId,
                          },
                        })
                      : clickTip('资源已删除')
                  "
                />
              </template>
              <template v-if="data.column.name == 'detectorLabel'">
                <hite-cell-tooltip
                  v-if="data.row.alarmType === 'trap'"
                  :value="data.row.detectorLabel"
                  is-link
                  @click="
                    data.row.recoverReason != 'DETECTOR_DELETED'
                      ? $toPage({
                          name: 'trapSettingDetail',
                          params: { id: data.row.detectorId },
                        })
                      : clickTip('规则已删除')
                  "
                />
                <hite-cell-tooltip
                  v-else-if="data.row.alarmType === 'syslog'"
                  :value="data.row.detectorLabel"
                  is-link
                  @click="
                    data.row.recoverReason != 'DETECTOR_DELETED'
                      ? $toPage({
                          name: 'syslogSettingEdit',
                          params: { id: data.row.detectorId },
                        })
                      : clickTip('规则已删除')
                  "
                />
                <hite-cell-tooltip
                  v-else
                  :value="data.row.detectorLabel"
                  is-link
                  @click="
                    data.row.recoverReason != 'DETECTOR_DELETED'
                      ? $toPage({
                          name: 'alarmRuleDetail',
                          params: { id: data.row.detectorId },
                        })
                      : clickTip('规则已删除')
                  "
                />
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
    <hite-dialog class="common-dialog" title="留言" :visible.sync="dialogConfirmVisible" width="30%" @close="dialogConfirmVisible = false">
      <hite-form :model="confirmForm" :rules="confirmRules" label-position="right" label-width="80px" ref="confirmForm"
        class="dialog-form leave-message-entry-form">
        <hite-form-item label="留言" prop="confirmInfo">
          <hite-input v-model="confirmForm.confirmInfo" placeholder="请输入" type="textarea" maxlength="255" :rows="4"></hite-input>
        </hite-form-item>
        <hite-form-item label="文件" prop="fileCode" style="margin-bottom: 3px;">
          <a class="upload-file" style="color:#46A0FC; line-height: 32px;" @click="uploadFile">点击上传</a>
          <form ref="fileform" style="display: none;">
            <input type="file" ref="fileInput" @change="fileChange" />
          </form>
          <div class="file-list-container">
            <div class="file-list" v-if="confirmForm.fileCode != null && confirmForm.fileCode != ''">
              <i class="el-icon-document"></i>
              <hite-tooltip :content="confirmForm.fileName" effect="dark" placement="top">
                <span class="file-name">{{ confirmForm.fileName }}</span>
              </hite-tooltip>
              <i class="file-success iconfont">&#xe63a;</i>
              <i class="file-remove iconfont" @click="removeFile">&#xe62f;</i>
            </div>
          </div>
        </hite-form-item>
      </hite-form>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="dialogConfirmVisible = false">取消</hite-button>
        <hite-button @click="confirmAlarm">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog class="common-dialog" title="导出" :visible.sync="dialogFullExportVisible" width="680px" @close="closeFullExportDialog" v-loading="fullExportLoading">
      <div class="dialog-wrapper">
        <hite-form :model="fullExportForm" :rules="fullExportRules" label-position="left" label-width="80px" ref="fullExportForm"
          class="dialog-form">
          <hite-row>
            <hite-form-item label="告警类型" prop="alarmTypes">
              <hite-select v-model="fullExportForm.alarmTypes" enum="monitor_detector_type" multiple></hite-select>
            </hite-form-item>
          </hite-row>
          <hite-row>
            <hite-form-item label="时间范围" prop="dateTimeRange">
              <el-date-picker
                v-model="fullExportForm.dateTimeRange"
                type="datetimerange"
                range-separator="至"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
                :picker-options="pickerOptions"
                :default-time="['00:00:00', '00:00:00']"
                format="yyyy-MM-dd HH:mm:ss"
                >
              </el-date-picker>
            </hite-form-item>
          </hite-row>
        </hite-form>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeFullExportDialog">取消</hite-button>
        <hite-button @click="confirmFullExport">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog class="common-dialog" title="告警备份文件" :visible.sync="dialogTrapBackupFileVisible" width="480px" @close="closeTrapBackupList">
      <div class="dialog-wrapper" v-loading="dialogTrapBackupFileLoading">
        <div class="dialog-table trap-backup-file-dialog">
          <hite-static-table ref="trapBackupFileTable" :config="trapBackupFileTableConfig" v-model="trapBackupPage">
          </hite-static-table>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeTrapBackupList">取消</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog class="common-dialog" title="人工恢复" :visible.sync="dialogEnsureVisible" width="600px" @close="closeEnsure">
      <hite-form :model="ensureForm" :rules="ensureRules" label-position="right" label-width="100px" ref="ensureForm"
        class="dialog-form leave-message-entry-form">
        <hite-form-item label="再次告警提醒" prop="delay" v-if="currTreeType !== 'storm'">
          <hite-radio-group v-model="ensureForm.delayTime" :options="delayTimeOptions">
          </hite-radio-group>
        </hite-form-item>
        <hite-form-item class="form-item-deleted" label="恢复后删除" prop="deleted">
          <hite-checkbox
            class="checkbox-is-delete"
            v-model="ensureForm.deleted"
          >人工恢复后删除当前告警记录，不会出现在历史告警中</hite-checkbox>
        </hite-form-item>
        <!-- 如果恢复后删除，确认信息不需要再展示 -->
        <hite-form-item v-if="!ensureForm.deleted" label="确认信息" prop="confirmData.confirmInfo">
          <hite-input v-model="ensureForm.confirmData.confirmInfo" placeholder="请输入" type="textarea" maxlength="1000" :rows="4"></hite-input>
        </hite-form-item>
      </hite-form>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeEnsure">取消</hite-button>
        <hite-button @click="confirmEnsureAlarm">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog
      class="common-dialog"
      title="告警延迟"
      :visible.sync="dialogDelayAlarmVisible"
      width="80%"
      @close="closeDelayAlarmDialog"
    >
      <div class="dialog-wrapper">
        <div class="dialog-table">
          <hite-main-table ref="delayAlarmTable" :config="delayAlarmTableConfig" :page="delayAlarmPage" @load="loadDelayAlarmPage" :searchBar="false">
            <template v-slot:row="data">
              <alarm-label v-if="data.column.name === 'level'" :value="data.row.level" />
              <hite-checkbox v-if="data.column.name == 'manualRecover'" v-model="data.row.manualRecover"
                disabled></hite-checkbox>
              <template v-if="data.column.name == 'indicator'">
                <span v-if="data.row.indicator">{{ data.row.indicator.label }}</span>
              </template>
            </template>
          </hite-main-table>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="closeDelayAlarmDialog">关闭</hite-button>
      </div>
    </hite-dialog>
    <recover-dialog
      v-if="recoverDialogCfg.visible"
      :visible="recoverDialogCfg.visible"
      :ids="recoverDialogCfg.ids"
      :tip="recoverDialogCfg.tip"
      :recoverAll="recoverDialogCfg.recoverAll"
      :alarmType="recoverDialogCfg.alarmType"
      @success="recoverDialogSuccess"
      @close="closeRecoverDialog"
    />
    <hite-beeper type="websocket" topics="alarm_change" @beep="initAlarmCount"></hite-beeper>
    <hite-beeper type="websocket" topics="alarm_delay_change" @beep="detectDelayAlarm"></hite-beeper>
    <hite-beeper v-if="isBeeper" type="timer" :timeout="1" @beep="refreshDuration"></hite-beeper>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss" scoped>
  .alarm-container {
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
  }
  .leave-message-entry-form {
    ::v-deep {
      .el-form-item__content {
        display: flex;
        .upload-file {
          white-space: nowrap;
        }
      }
    }
    .file-list-container {
      flex: 1;
      overflow: hidden;
      margin-left: 20px;
      .file-list {
        max-width: 100%;
        display: inline-flex;
        float: right;
        height: 32px;
        line-height: 32px;
        .el-icon-document {
          line-height: 32px;
        }
        .file-name {
          flex: 1;
          overflow: hidden;
          white-space: nowrap;
          text-overflow: ellipsis;
        }
        .file-success,
        .file-remove {
          font-size: 12px;
        }
        .file-success {
          display: inline-block;
          color: #52bc47;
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
    }
  }
  .trap-backup-file-dialog {
    padding: 10px 26px 10px 26px;
  }

  .form-item-deleted {
    ::v-deep {
      .el-form-item__content {
        line-height: 32px;
      }
    }
  }
  .alarm-container ::v-deep .alarm-label-column .cell {
    white-space: pre;
  }
</style>
