<template>
  <div class="container alarmHistoryPage-container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table ref="table" :config="this.currTreeId === -1? tableConfig: this.currTreeId === 1? alarmTableConfig: recoverTableConfig" :page="page" @load="loadPage">
          <template v-slot:row="data">
            <div class="level-bg" :class="getLevelStatusColor(data.row.alarmLevel)" v-if="data.column.name === 'alarmLevel'">
              <hite-enum
                :value="data.row.alarmLevel"
                enum="monitor_detector_level"
              ></hite-enum>
            </div>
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
    <hite-dialog title="确认告警" :visible.sync="dialogConfirmVisible" width="30%" :show-close="false" :close-on-click-modal="false"
      @close="dialogConfirmVisible = false" :close-on-press-escape="false" destroy-on-close>
      <hite-form :model="confirmForm" :rules="confirmRules" label-position="right" label-width="80px" ref="confirmForm"
        class="dialog-form">
        <hite-form-item label="确认信息" prop="confirmInfo">
          <hite-input v-model="confirmForm.confirmInfo" placeholder="请输入" type="textarea" maxlength="1000" :rows="4"></hite-input>
        </hite-form-item>
      </hite-form>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="dialogConfirmVisible = false">取消</hite-button>
        <hite-button type="primary" @click="confirmAlarm">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-beeper v-if="isBeeper" v-show="false" type="timer" :timeout="1"
      @beep="refreshDuration"></hite-beeper>
  </div>
</template>

<script src="./alarmHistoryPage.js">
</script>

<style lang="scss" scoped>
  .alarmHistoryPage-container {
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
  }
</style>