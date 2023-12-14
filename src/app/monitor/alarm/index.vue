<template>
  <div class="container alarm-container">
    <left-right-template :leftWidth="180" height="100%" mode="switch">
      <div slot="leftside" class="leftsideBody">
        <div class="tree-wrapper">
          <hite-tree
            class="filter-tree"
            :data="alarmTreeData"
            :props="defaultProps"
            :highlight-current="true"
            node-key="id"
            default-expand-all
            @node-click="nodeClick"
            ref="tree">
          </hite-tree>
        </div>
      </div>
      <div slot="rightside" class="rightsideBody">
        <div class="right-flexible-wrapper">
          <hite-main-table ref="table" :config="this.currTreeId === -1? tableConfig: this.currTreeId === 1? alarmTableConfig: recoverTableConfig" :page="page" @load="loadPage">
            <template #headers v-if="this.currTreeId != 2">
              <hite-button type="primary" @click="batchRecoverAlarm">人工恢复</hite-button>
            </template>
            <template v-slot:row="data">
              <div class="level-bg" :class="getLevelStatusColor(data.row.alarmLevel)" v-if="data.column.name === 'alarmLevel'">
                <hite-enum
                  :value="data.row.alarmLevel"
                  enum="monitor_detector_level"
                ></hite-enum>
              </div>
              <template v-if="data.column.name == 'resourceLabel'">
                <a
                  @click="data.row.recoverReason != 'RESOURCE_DELETED'? $toPage({name: 'resourceView', params:{meta: data.row.resourceClass, template: 'resource', id: data.row.resourceId}}): clickTip('资源已删除')"
                  style="color:#18AFFF">
                  {{ data.row.resourceLabel}}
                </a>
              </template>
              <template v-if="data.column.name == 'detectorLabel'">
                <a
                  @click="data.row.recoverReason != 'DETECTOR_DELETED'? $router.push({name: 'trapSettingDetail', params:{id: data.row.detectorId}}): clickTip('规则已删除')"
                  style="color:#18AFFF"
                  v-if="data.row.alarmType === 'trap'"
                  >
                  {{ data.row.detectorLabel}}
                </a>
                <a
                  @click="data.row.recoverReason != 'DETECTOR_DELETED'? $router.push({name: 'syslogSettingEdit', params:{id: data.row.detectorId}}): clickTip('规则已删除')"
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
    <hite-dialog title="确认告警" :visible.sync="dialogConfirmVisible" width="30%">
      <hite-form :model="confirmForm" :rules="confirmRules" label-position="right" label-width="80px" ref="confirmForm"
        class="dialog-form">
        <hite-form-item label="附件" prop="fileCode" style="margin-bottom: 3px;">
          <a style="color:#46A0FC; line-height: 32px;" @click="uploadFile">点击</a><span style="line-height: 32px;">上传附件</span>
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
        <hite-form-item label="确认信息" prop="confirmInfo">
          <hite-input v-model="confirmForm.confirmInfo" placeholder="请输入" type="textarea" maxlength="1000" :rows="4"></hite-input>
        </hite-form-item>
      </hite-form>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="dialogConfirmVisible = false">取消</hite-button>
        <hite-button type="primary" @click="confirmAlarm">确定</hite-button>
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
    .level-bg {
      display: inline-block;
      height: 26px;
      line-height: 26px;
      padding: 0 16px;
      border-radius: 2px 2px 2px 2px;
      text-align: center;
      &.urgency {
        background-color: #F84040;
      }
      &.senior {
        background-color: #AC2DE9;
      }
      &.lurgency {
        background-color: #F88240;
      }
      &.general {
        background-color: #F2EB40;
      }
      &.hint {
        background-color: #44B2FF;
      }
    }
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
</style>
