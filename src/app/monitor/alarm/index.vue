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
              <hite-button @click="batchRecoverAlarm" v-if="(currTreeId < 0 || (currTreeId > 0 && currTreeId % 2 == 1)) && $$hiteConfig.alarm.config.alarmRecoverEnsure == 'recover' && $hasPermission('monitor:alarm:recover')">恢复</hite-button>
              <hite-button @click="batchEnsureAlarm" v-if="$$hiteConfig.alarm.config.alarmRecoverEnsure == 'ensure' && $hasPermission('monitor:alarm:recover')">确认</hite-button>
              <hite-button @click="exportAlarm" v-if="currTreeType == 'perf' && currTreeId > 0">导出</hite-button>
            </template>
            <template v-slot:row="data">
              <alarm-label v-if="data.column.name === 'alarmLevel'" :value="data.row.alarmLevel"></alarm-label>
              <template v-if="data.column.name === 'theme'">
                {{ data.row.alarmValue != null && data.row.alarmValue != '' && JSON.parse(data.row.alarmValue).label }}
              </template>
              <template v-if="data.column.name === 'indicatorLabel'">
                {{ (data.row.indicatorKey != null && data.row.indicatorKey !== ''? data.row.indicatorKey.split(':')[1]: '') + data.row.indicatorLabel }}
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
        class="dialog-form leave-message-entry-form">
        <hite-form-item label="留言" prop="confirmInfo">
          <hite-input v-model="confirmForm.confirmInfo" placeholder="请输入" type="textarea" maxlength="1000" :rows="4"></hite-input>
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
    <hite-beeper type="websocket" topics="alarm_change" @beep="initAlarmCount"></hite-beeper>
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
</style>
