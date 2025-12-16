<template>
  <div class="container dataclean-container">
    <hite-button class="dataclean-btn" v-permission="['data:clean:save']" :disabled="!unsave" @click="saveDays" :loading="saveLoading">保存</hite-button>
<!--    <hite-button class="dataclean-btn" :disabled="unsave" @click="manualClean" :loading="cleanLoading">马上执行清理</hite-button>-->
    <hite-tip key="tip" style="display: inline-block; margin-left: 10px">
      <span>
        <span class="tips">提示：清理工作会在每天夜间自动执行</span>
      </span>
    </hite-tip>
    <hite-form
      label-position="right"
      label-width="300px"
      ref="form"
      class="content-form"
      :rules="rules"
      :model="config"
    >
      <hite-collapse class="dataclean-collapse">
        <hite-collapse-item title="保留天数设置" name="1">
          <main class="content">
            <hite-row>
              <hite-col :span="12">
                <hite-form-item label="trap信息保存天数" prop="trapKeepDays">
                  <hite-input-number v-model="config.trapKeepDays" :min=1 :max="99999999" :step=1 :controls="false"/>
                </hite-form-item>
              </hite-col>
              <hite-col :span="12">
                <hite-form-item label="Syslog信息保存天数" prop="syslogKeepDays">
                  <hite-input-number v-model="config.syslogKeepDays" :min=1 :max="99999999" :step=1 :controls="false"/>
                </hite-form-item>
              </hite-col>
              <hite-col :span="12">
                <hite-form-item label="历史告警保存天数" prop="alarmKeepDays">
                  <hite-input-number v-model="config.alarmKeepDays" :min=1 :max="99999999" :step=1 :controls="false"/>
                </hite-form-item>
              </hite-col>
              <hite-col :span="12">
                <hite-form-item label="用户消息保存天数" prop="messageKeepDays">
                  <hite-input-number v-model="config.messageKeepDays" :min=1 :max="99999999" :step=1 :controls="false"/>
                </hite-form-item>
              </hite-col>
              <hite-col :span="12">
                <hite-form-item label="北向接口发送记录保存天数" prop="outboundRecordKeepDays">
                  <hite-input-number v-model="config.outboundRecordKeepDays" :min=1 :max="99999999" :step=1 :controls="false"/>
                </hite-form-item>
              </hite-col>
              <hite-col :span="12">
                <hite-form-item label="IP扫描记录保存天数" prop="ipScanRecordKeepDays">
                  <hite-input-number v-model="config.ipScanRecordKeepDays" :min=1 :max="99999999" :step=1 :controls="false"/>
                </hite-form-item>
              </hite-col>
              <hite-col :span="12">
                <hite-form-item label="MQTT转发记录保存天数" prop="mqttForwardingKeepDays">
                  <hite-input-number v-model="config.mqttForwardingKeepDays" :min=1 :max="99999999" :step=1 :controls="false"/>
                </hite-form-item>
              </hite-col>
            </hite-row>
          </main>
        </hite-collapse-item>
      </hite-collapse>
    </hite-form>
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.dataclean-container {
  padding: 12px;
}

.dataclean-collapse {
  .content {
    padding: 20px;
  }
}

.dataclean-btn {
  margin-bottom: 10px;
}

::v-deep {
  .el-input-number .el-input__inner {
    text-align: center !important;
  }
  .el-form-item__content {
    width: 140px;
  }
}
</style>
