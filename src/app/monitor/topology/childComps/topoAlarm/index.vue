<template>
  <div
    class="topo-alarm-container"
    ref="topoAlarm"
    :class="$$hiteConfig.topo.config.topoAlarm.allAlarm && 'onlyAllAlarm'"
  >
    <div v-if="$$hiteConfig.topo.config.topoAlarm.fixed" class="fixed-drag">
      <img
        @mousedown="mousedown"
        :src="getDragImg()"
        draggable="false"
      />
    </div>
    <!-- -->
    <el-tabs
      v-model="activeName"
      @tab-click="handleClick"
    >
      <el-tab-pane v-for="tab in tabs" :name="tab.index" :key="tab.title">
        <span slot="label">
          <!-- <el-badge
            :hidden="tab.count < 1"
            :value="tab.count"
            class="item"
            :max="99"
          >
          </el-badge> -->
            {{ tab.title }}
        </span>
        <hite-main-table
          v-if="tableLoaded"
          ref="table"
          v-model="tableConfig"
          :page="page"
          @load="loadPage"
          :searchBar="false"
        >
          <template v-slot:row="data">
            <alarm-label
              v-if="data.column.name === 'alarmLevel'"
              :value="data.row.alarmLevel"
            ></alarm-label>
            <template v-if="data.column.name === 'theme'">
              {{
                data.row.alarmValue != null &&
                data.row.alarmValue != "" &&
                JSON.parse(data.row.alarmValue).label
              }}
            </template>
            <template v-if="data.column.name === 'indicatorLabel'">
              {{
                (data.row.indicatorKey != null && data.row.indicatorKey !== ""
                  ? data.row.indicatorKey.split(":")[1]
                  : "") + data.row.indicatorLabel
              }}
            </template>
            <template v-if="data.column.name == 'resourceLabel'">
              <a
                v-if="data.row.alarmType === 'trap'"
                style="color: #18afff"
                @click="() => handleTrapResourceClick(data)"
              >
                {{ data.row.resourceLabel }}
              </a>
              <a
                v-else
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
                style="color: #18afff"
              >
                {{ data.row.resourceLabel }}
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
      </el-tab-pane>
    </el-tabs>

    <hite-dialog
      title="留言"
      :visible.sync="dialogConfirmVisible"
      width="30%"
      @close="dialogConfirmVisible = false"
    >
      <hite-form
        :model="confirmForm"
        :rules="confirmRules"
        label-position="right"
        label-width="80px"
        ref="confirmForm"
        class="dialog-form leave-message-entry-form"
      >
        <hite-form-item label="留言" prop="confirmInfo">
          <hite-input
            v-model="confirmForm.confirmInfo"
            placeholder="请输入"
            type="textarea"
            maxlength="255"
            :rows="4"
          ></hite-input>
        </hite-form-item>
        <hite-form-item label="文件" prop="fileCode" style="margin-bottom: 3px">
          <a
            class="upload-file"
            style="color: #46a0fc; line-height: 32px"
            @click="uploadFile"
            >点击上传</a
          >
          <form ref="fileform" style="display: none">
            <input type="file" ref="fileInput" @change="fileChange" />
          </form>
          <div class="file-list-container leave-message-entry-form">
            <div
              class="file-list"
              v-if="confirmForm.fileCode != null && confirmForm.fileCode != ''"
            >
              <i class="el-icon-document"></i>
              <hite-tooltip
                :content="confirmForm.fileName"
                effect="dark"
                placement="top"
              >
                <span class="file-name">{{ confirmForm.fileName }}</span>
              </hite-tooltip>
              <i class="file-success iconfont">&#xe63a;</i>
              <i class="file-remove iconfont" @click="removeFile">&#xe62f;</i>
            </div>
          </div>
        </hite-form-item>
      </hite-form>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="dialogConfirmVisible = false"
          >取消</hite-button
        >
        <hite-button @click="confirmAlarm">确定</hite-button>
      </div>
    </hite-dialog>

    <hite-dialog
      title="告警确认"
      :visible.sync="dialogEnsureVisible"
      width="600px"
      @close="closeEnsure"
    >
      <hite-form
        :model="ensureForm"
        :rules="ensureRules"
        label-position="right"
        label-width="100px"
        ref="ensureForm"
        class="dialog-form leave-message-entry-form"
      >
        <hite-form-item
          label="再次告警提醒"
          prop="delay"
          v-if="ensureForm.alarmType !== 'storm'"
        >
          <hite-radio-group
            v-model="ensureForm.delayTime"
            :options="delayTimeOptions"
          >
          </hite-radio-group>
        </hite-form-item>
        <hite-form-item label="确认信息" prop="confirmData.confirmInfo">
          <hite-input
            v-model="ensureForm.confirmData.confirmInfo"
            placeholder="请输入"
            type="textarea"
            maxlength="1000"
            :rows="4"
          ></hite-input>
        </hite-form-item>
      </hite-form>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeEnsure">取消</hite-button>
        <hite-button @click="confirmEnsureAlarm">确定</hite-button>
      </div>
    </hite-dialog>

    <hite-beeper
      type="websocket"
      topics="alarm_change"
      @beep="initAlarmCount"
    ></hite-beeper>
    <hite-beeper
      v-if="isBeeper"
      type="timer"
      :timeout="1"
      @beep="refreshDuration"
    ></hite-beeper>
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.topo-alarm-container {
  position: relative;
  background: var(--basic-bg-color);
  z-index: 1;
  border-top: 1px solid var(--leftside-body-border-color);
  width: 100%;

  ::v-deep {
    .el-badge__content.is-fixed {
      top: -2px;
      right: -24px;
      transform: scale(0.8);
    }
    .el-tabs.el-tabs--left .el-tabs__header .el-tabs__item {
      padding: 0 24px;
    }
    .el-tabs__content {
      height: 100%;
    }
  }

  &.onlyAllAlarm {
    ::v-deep {
      .el-tabs__header {
        display: none;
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

  &.file-list-container {
    flex: 1;
    overflow: hidden;
    margin-left: 20px;
    .file-list {
      color: var(--basic-font-color);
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
        color: var(--basic-font-color);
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
<style lang="scss">
.topo-alarm-fixed {
  position: fixed;
  width: 100%;
  bottom: 0;
  left: 0;
  z-index: 9999;
}
.fixed-drag {
  text-align: center;
  position: relative;
  top: 12px;
  z-index: 1;
  margin-top: -12px;
  img {
    cursor: n-resize;
  }
}
</style>
