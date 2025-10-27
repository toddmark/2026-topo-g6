<template>
  <div class="container databackup-container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table
          ref="table"
          v-model="tableConfig"
          :page="page"
          @load="loadPage"
          >
          <template #headers>
            <hite-button key="set" v-permission="['db:backup:setting']" @click="showCycleDate">设置</hite-button>
            <hite-button key="backup" v-permission="['db:backup:add']" @click="showManualDialog" :loading="manualBackupLoading">手动备份</hite-button>
            <hite-button key="del" v-permission="['db:backup:del']" @click="batchDelBackup">删除</hite-button>
          </template>
          <template v-slot:row="data">
            <template v-if="data.column.name === 'size'">
              {{ __tFormatNumber({ value: data.row.size, unit: 'Byte', divisor: 1024 }) }}
            </template>
            <template v-if="data.column.name === 'state'">
              <span>
                <el-tooltip
                  :manual="data.row.state !== 'FAILED'"
                  effect="dark"
                  :content="data.row.msg"
                  placement="top"
                >
                  <hite-enum
                    v-model="data.row.state"
                    :options="data.column.options"
                    :style="'color: ' + (data.column.options.find(op=>op.value===data.row.state).color)"
                  ></hite-enum>
                </el-tooltip>
              </span>
            </template>
          </template>
        </hite-main-table>
      </div>
    </div>
    <hite-dialog title="设置" :visible.sync="dialogSettingBackupVisible" width="600px" @close="closeSettingDialog">
      <div class="dialog-wrapper backup-dialog-wrapper" v-loading="settingFormLoading">
        <hite-form :model="settingForm" :rules="settingRules" label-position="right" label-width="100px"
          ref="settingForm" class="dialog-form">
          <hite-row>
            <hite-col :span="24">
              <hite-form-item label="备份周期" prop="cycle">
                <hite-radio-group
                  class="cycle-type-radio-group"
                  v-model="settingForm.cycle"
                  :options="cycleOptions"
                  @change="cycleChange"
                >
                </hite-radio-group>
              </hite-form-item>
            </hite-col>
            <hite-col :span="24">
              <hite-form-item label="时间" prop="time">
                <div class="time">
                  <hite-select
                    v-if="'week' === settingForm.cycle"
                    class="day-select"
                    v-model="settingForm.dayOfWeek"
                    :options="daysOfWeekOptions"
                    first
                    key="dayOfWeek"
                  ></hite-select>
                  <hite-select
                    v-else-if="'month' === settingForm.cycle"
                    class="day-select"
                    v-model="settingForm.dayOfMonth"
                    :options="daysOfMonthOptions"
                    first
                    key="dayOfMonth"
                  ></hite-select>
                  <el-time-picker
                    v-model="settingForm.time"
                    class="time-picker"
                    :picker-options="{
                      selectableRange: '00:00:00-23:59:59',
                    }"
                    format="HH:mm"
                    value-format="HH:mm"
                    placeholder="请选择时间"
                  >
                  </el-time-picker>
                </div>
              </hite-form-item>
            </hite-col>
            <hite-col :span="24">
              <hite-form-item label="是否开启" prop="enable">
                <hite-switch
                  v-model="settingForm.enable"
                  :active-value="true"
                  :inactive-value="false"
                  active-text="开启"
                  inactive-text="关闭">
                </hite-switch>
              </hite-form-item>
            </hite-col>
            <hite-row>
              <hite-col :span="24">
                <hite-form-item label="备份模式" prop="overall">
                  <hite-radio-group v-model="settingForm.overall" :options="overallOptions" />
                </hite-form-item>
              </hite-col>
            </hite-row>
          </hite-row>
        </hite-form>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeSettingDialog">取消</hite-button>
        <hite-button @click="confirmSetting">保存</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog title="手动备份" :visible.sync="dialogManualVisible" width="600px" @close="closeManualDialog">
      <div class="dialog-wrapper backup-dialog-wrapper">
        <hite-form :model="manualForm" label-position="right" label-width="100px" ref="manualForm" class="dialog-form">
          <hite-row>
            <hite-col :span="24">
              <hite-form-item label="备份模式" prop="overall">
                <hite-radio-group v-model="manualForm.overall" :options="overallOptions" />
              </hite-form-item>
            </hite-col>
          </hite-row>
        </hite-form>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeManualDialog">取消</hite-button>
        <hite-button @click="confirmManual">保存</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog title="还原提示" :visible.sync="dialogRestoreVisible" width="530px" @close="closeRestoreDialog">
      <div class="dialog-wrapper restore-dialog-wrapper">
        <div class="content content-footer">
          <div class="content-left">
            <div class="content-title">如果需要进行数据恢复，请联系技术人员进行操作指导！</div>
            <div class="content-row-wrapper">
              <template v-if="restoreForm.type === 'forever'">
                <hite-row class="content-row" :gutter="32">
                  <hite-col :span="24">
                    <div class="content-text">
                      <div class="label">服务期限：</div>
                      <div class="value">{{ restoreForm.serviceDate }}</div>
                    </div>
                  </hite-col>
                </hite-row>
              </template>
              <hite-row class="content-row" :gutter="32">
                <hite-col :span="24">
                  <div class="content-text">
                    <div class="label">服务单位：</div>
                    <div class="value">{{ aboutConfig.providerCompany }}</div>
                  </div>
                </hite-col>
              </hite-row>
              <hite-row class="content-row" :gutter="32">
                <hite-col :span="24">
                  <div class="content-text">
                    <div class="label">公司电话：</div>
                    <div class="value">{{ aboutConfig.companyPhone }}</div>
                  </div>
                </hite-col>
              </hite-row>
              <hite-row class="content-row" :gutter="32">
                <hite-col :span="24">
                  <div class="content-text">
                    <div class="label">公司网址：</div>
                    <div class="value">{{ aboutConfig.companyWebsite }}</div>
                  </div>
                </hite-col>
              </hite-row>
            </div>
          </div>
          <div v-if="aboutConfig.qrcode" class="content-right">
            <img class="qr-code" :src="aboutConfig.qrcode" style="height: 112px; width: 112px;;" />
          </div>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeRestoreDialog">确认</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.backup-dialog-wrapper {

  .time {
    display: flex;
    justify-content: flex-start;
    align-items: center;
    .time-picker {
      flex: 1;
    }
    ::v-deep {
      .el-input__prefix {
        line-height: 32px;
      }
      .el-date-editor.el-input {
        width: 100%;
      }
    }
    .separator {
      color: var(--basic-font-color);
      padding-left: 2px;
      padding-right: 2px;
    }
  }
  .cycle-type-radio-group {
    ::v-deep {
      .el-radio {
        height: 32px;
        line-height: 32px;
      }
    }
  }

  .day-select {
    width: 150px;
    margin-right: 10px;
  }
}
.restore-dialog-wrapper {
  .content {
    padding: 15px 25px;
    border-radius: 8px;
    .content-row-wrapper {
      .content-row {
        margin-top: 8px;
        // &:first-child {
        //   margin-top: 16px;
        // }
      }
      .content-row-licensed {
        margin-top: 15px;
      }
      .content-row-usedNode {
        margin-top: 6px;
      }
    }
    .content-title {
      font-size: 14px;
      font-weight: 600;
      color: var(--basic-font-color);
      line-height: 22px;
    }
    .content-text {
      font-size: 14px;
      font-weight: 400;
      color: var(--basic-font-color);
      line-height: 22px;
      .label {
        float: left;
      }

      .label-usedNode {
        line-height: 40px;
      }

      .value {
        overflow: hidden;
        word-break: break-all;
      }
    }
  }
  .content-footer {
    padding-bottom: 15px;
    display: flex;
    .content-left {
      flex: 1;
    }
    .content-right {
      .qr-code {
      }
    }
  }
}
</style>
