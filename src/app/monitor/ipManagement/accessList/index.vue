<template>
  <div class="container ipManagement-container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table ref="table" v-model="tableConfig" :page="page" @load="queryIpList">
          <template #headers>
            <hite-button type="primary" @click="moveSelectionOutWhiteList">移出名单</hite-button>
            <hite-button type="primary" @click="openScanParametersDialog">告警策略</hite-button>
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
              <div :class="data.row.ipStatus === '1' ? 'green-column' : 'red-column'
                ">
                <hite-enum :value="data.row.ipStatus" enum="ip_monitor_status"></hite-enum>
              </div>
            </template>
          </template>
        </hite-main-table>
      </div>
    </div>
    <hite-dialog class="common-dialog scan-parameters-dialog" title="告警策略" :visible="scanParametersDialog.visible"
      width="1000px" height="80%" @close="closeScanParametersDialog">
      <div class="dialog-wrapper" v-loading="scanParametersDialog.loading">
        <hite-form :model="scanParametersDialog.form" :rules="scanParametersDialog.rules" label-position="right"
          label-width="78px" ref="scanParametersDialogForm" class="content-form">
          <hite-row>
            <hite-col :span="10.5">
              <hite-form-item label="IP告警类型" prop="alertType" key="alertType">
                <el-checkbox class="alertType-checkbox" v-for="(item) in scanParametersDialog.alertTypeOptions"
                  :key="item.value" v-model="scanParametersDialog.form[item.formKey]">
                  {{ item.label }}
                </el-checkbox>
              </hite-form-item>
            </hite-col>
            <hite-col :span="13.5">
              <hite-form-item label="告警等级" prop="alertLevel" key="alertLevel">
                <el-radio-group v-model="scanParametersDialog.form.alertLevel" class="common-level-radios">
                  <el-radio v-for="opt in scanParametersDialog.commonRadioOptions" :label="opt.value" :key="opt.value">
                    <span :class="opt.class">{{ opt.label }}</span>
                  </el-radio>
                </el-radio-group>
              </hite-form-item>
            </hite-col>
          </hite-row>
        </hite-form>
      </div>
      <div slot="footer" class="dialog-footer" v-loading="scanParametersDialog.loading" element-loading-text=" "
        element-loading-spinner=" ">
        <hite-button @click="closeScanParametersDialog">关闭</hite-button>
        <hite-button :loading="scanParametersDialog.cfmBtnLoading" @click="updateScanParameters">保存</hite-button>
      </div>
    </hite-dialog>
    <hite-beeper type="websocket" topics="ip_scan_alert_config" @beep="refreshAlertConfig"></hite-beeper>
    <hite-beeper type="websocket" topics="ip_manager_white_list" @beep="refreshTable"></hite-beeper>
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.dialog-wrapper {
  padding: 25px 25px 20px 53px;

  .alertType-checkbox {
    line-height: 32px;
    margin-right: 8px;
  }

  .common-level-radios {
    justify-content: start;
  }
}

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
        color: #90793d;
      }

      .hint {
        color: #44b2ff;
      }
    }
  }
}

::v-deep {
  .static-table-container .static-table-wrapper .el-table__expanded-cell[class*="cell"] {
    padding: 8px 8px 8px 46px;

    &>div {
      border: none;
    }
  }

  .main-table-container .btn-group {
    margin-bottom: 0;

    &>div {
      margin-bottom: 10px;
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
</style>
