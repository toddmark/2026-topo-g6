<template>
  <hite-dialog
    class="common-dialog"
    :title="title"
    :visible="visible"
    width="600px"
    @close="close"
  >
    <hite-form
      :model="form"
      :rules="rules"
      label-position="right"
      label-width="100px"
      ref="form"
      class="dialog-form leave-message-entry-form"
      v-loading="loading"
    >
      <hite-form-item
        label="再次告警提醒"
        prop="delay"
        v-if="currTreeType !== 'storm'"
      >
        <hite-radio-group v-model="form.delayTime" :options="delayTimeOptions">
        </hite-radio-group>
      </hite-form-item>
      <hite-form-item
        class="form-item-deleted"
        label="恢复后删除"
        prop="deleted"
      >
        <hite-checkbox class="checkbox-is-delete" v-model="form.deleted"
          >人工恢复后删除当前告警记录，不会出现在历史告警中</hite-checkbox
        >
      </hite-form-item>
      <!-- 如果恢复后删除，确认信息不需要再展示 -->
      <hite-form-item
        v-if="!form.deleted"
        label="确认信息"
        prop="confirmData.confirmInfo"
      >
        <hite-input
          v-model="form.confirmData.confirmInfo"
          placeholder="请输入"
          type="textarea"
          maxlength="1000"
          :rows="4"
        ></hite-input>
      </hite-form-item>
      <template v-if="isTrapOrSyslog && isSingle && ruleDetail">
        <hite-form-item label="定时恢复" prop="timing">
          <div class="timing-container">
            <hite-checkbox v-model="form.timing"></hite-checkbox>
            <hite-tip>
              注意：开启告警定时恢复后仅会对所选的告警规则生效
            </hite-tip>
          </div>
        </hite-form-item>
        <template v-if="form.timing">
          <hite-form-item label="告警规则" prop="detectorLabel">
            <hite-link
              :border="true"
              :notLinkSwitch="false"
              @click="popAlarmRuleDetail"
              style="flex: 1"
              >{{ form.detectorLabel }}</hite-link
            >
          </hite-form-item>
          <hite-form-item label="时间(小时)" prop="timeout">
            <hite-input-number
              v-model="form.timeout"
              :max="168"
              :min="1"
              :controls="false"
              placeholder="请输入"
              style="width: 100%"
            />
          </hite-form-item>
        </template>
      </template>
    </hite-form>
    <div
      slot="footer"
      class="dialog-footer"
      v-loading="loading"
      element-loading-text=" "
      element-loading-spinner=" "
    >
      <hite-button type="default" @click="close">取消</hite-button>
      <hite-button :loading="confirmBtnLoading" @click="confirm"
        >确定</hite-button
      >
    </div>

    <trap-rule-detail-dialog
      v-if="trapRuleDialogCfg.visible"
      :visible="trapRuleDialogCfg.visible"
      :form="trapRuleDialogCfg.form"
      :title="trapRuleDialogCfg.title"
      @close="closeTrapRuleDetailDialog"
    />

    <syslog-rule-detail-dialog
      v-if="syslogRuleDialogCfg.visible"
      :visible="syslogRuleDialogCfg.visible"
      :form="syslogRuleDialogCfg.form"
      :title="syslogRuleDialogCfg.title"
      @close="closeSyslogRuleDetailDialog"
    />
  </hite-dialog>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.timing-container {
  display: inline-flex;
  align-items: center;
  width: 100%;
  .alert-display {
    white-space: nowrap;
    flex: 1;
    margin-left: 8px;
    padding: 5px 8px;
  }
}
</style>
