<template>
  <div class="container ipManagement-container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table ref="table" v-model="tableConfig" :page="page" @load="queryIpList">
          <template #headers>
            <hite-button type="primary" @click="moveSelectionOutWhiteList" permission="monitor:accessList:config">移出名单</hite-button>
            <hite-button type="primary" @click="openScanParametersDialog" permission="monitor:accessList:config">告警策略</hite-button>
            <div v-if="ifShowCurrentAlert" class="alert-display">
              <div class="alert-display-text">
                <i class="el-icon-info"></i>
                <div class="alert-display-word">
                  <span>当前</span><template v-if="alertTypeDisplay">策略：{{ alertTypeDisplay
                  }}</template><template v-if="alertLevelDisplay"><span>产生</span><span
                      :class="alertLevelDisplay.class">{{
                        alertLevelDisplay.label }}告警</span></template>
                </div>
              </div>
            </div>
          </template>
          <template v-slot:row="data">
            <template v-if="data.column.name == 'ipStatus'">
              <div :class="getIpStatusClass(data.row.ipStatus)">
                <hite-enum :value="data.row.ipStatus" enum="ip_monitor_status"></hite-enum>
              </div>
            </template>
            <template v-if="data.column.name == 'resourceLabel'">
              <a
                v-if="data.row.metaClass && !['ipDevice', 'unknownSwitch'].includes(data.row.metaClass)"
                @click="$toPage({name: 'performanceDetail', params:{id: data.row.resourceId, meta: data.row.metaClass}})"
                style="color:#18AFFF;white-space: nowrap;"
              >
                {{ data.row.resourceLabel }}
              </a>
              <span v-else style="color: var(--basic-font-color);">{{ data.row.resourceLabel || "--" }}</span>
            </template>
          </template>
        </hite-main-table>
      </div>
    </div>
    <hite-dialog class="common-dialog scan-parameters-dialog" title="告警策略" :visible="scanParametersDialog.visible"
      width="1000px" height="80%" @close="closeScanParametersDialog">
      <div class="dialog-wrapper" v-loading="scanParametersDialog.loading">
        <hite-form :model="scanParametersDialog.form" :rules="scanParametersDialog.rules" label-position="right"
          label-width="100px" ref="scanParametersDialogForm" class="content-form" inline>
          <hite-form-item label="IP告警类型" prop="alertType" key="alertType" iStyle="padding-right: 0">
            <el-checkbox class="alertType-checkbox" v-for="(item) in scanParametersDialog.alertTypeOptions"
              :key="item.value" v-model="scanParametersDialog.form[item.formKey]">
              {{ item.label }}
            </el-checkbox>
          </hite-form-item>
          <hite-form-item label="告警等级" prop="alertLevel" key="alertLevel" iStyle="padding-right: 0">
            <alarm-input v-model="scanParametersDialog.form.alertLevel" />
          </hite-form-item>
          <hite-form-item label="通知方式名称" prop="noticeMethodId" key="noticeMethodId" iStyle="padding-right: 0">
            <hite-select
              v-model="scanParametersDialog.form.noticeMethodId"
              :options="scanParametersDialog.noticeMethodOptions"
              placeholder="请选择"
              clearable
              filterable
              default-first-option
            ></hite-select>
          </hite-form-item>
        </hite-form>
      </div>
      <div slot="footer" class="dialog-footer" v-loading="scanParametersDialog.loading" element-loading-text=" "
        element-loading-spinner=" ">
        <hite-button type="default" @click="closeScanParametersDialog">取消</hite-button>
        <hite-button :loading="scanParametersDialog.cfmBtnLoading" @click="updateScanParameters">保存</hite-button>
      </div>
    </hite-dialog>
    <hite-beeper type="websocket" topics="ip_scan_alert_config" @beep="refreshAlertConfig"></hite-beeper>
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.alert-display {
  padding: 5px 16px;
  background: rgba(20, 137, 244, 0.1);
  border-radius: 4px;
  opacity: 1;
  margin-left: 8px;
  float: left;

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
      font-size: 14px;

      .urgency {
        color: #f84040;
      }

      .senior {
        color: #ac2de9;
      }

      .lurgency {
        color: #f88240;
      }

      .general {
        color: #AB8500;
      }

      .hint {
        color: #44b2ff;
      }
    }
  }
}

::v-deep {
  .el-radio-group {
    padding-right: 0;
    .el-radio {
      margin-right: 4px;
      &:last-child {
        margin-right: 0;
      }
      .el-radio__label {
        padding-left: 8px;
      }
    }
  }
}
</style>

<style lang="scss">
.ip-management-history-dialog {
  .dialog-wrapper {
    padding: 16px 24px 12px;

    .hite-form .el-form-item {
      margin-bottom: 8px;
    }
  }
}
.scan-parameters-dialog {
  .dialog-wrapper {
    padding: 25px 5px 20px 29px !important;

    .alertType-checkbox {
      line-height: 32px;
      margin-right: 8px;
    }
  }
}
</style>
