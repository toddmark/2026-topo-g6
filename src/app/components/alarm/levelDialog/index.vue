<template>
  <hite-dialog
    :title="title"
    :visible="visible"
    :width="
      Object.keys($$hiteConfig.alarm.config.alarmLevelColorValue).length === 7
        ? '710px'
        : '500px'
    "
    @close="close"
  >
    <div class="dialog-wrapper" v-loading="finalLoading">
      <hite-form
        :model="form"
        :rules="rules"
        label-position="left"
        label-width="70px"
        ref="form"
        class="dialog-form"
      >
        <hite-row>
          <hite-col :span="24">
            <hite-form-item label="告警等级" prop="level">
              <alarm-input v-model="form.level" />
            </hite-form-item>
          </hite-col>
          <hite-col :span="24">
            <hite-form-item label="通知方式" prop="noticeMethodId">
              <hite-select
                v-model="form.noticeMethodId"
                :options="noticeMethodOptions"
                placeholder="请选择"
                clearable
                filterable
                default-first-option
              ></hite-select>
            </hite-form-item>
          </hite-col>
        </hite-row>
      </hite-form>
    </div>
    <div
      slot="footer"
      class="dialog-footer"
      v-loading="finalLoading"
      element-loading-text=" "
      element-loading-spinner=" "
    >
      <hite-button type="default" @click="close">取消</hite-button>
      <hite-button :loading="cfmBtnLoading" @click="save">保存</hite-button>
    </div>
  </hite-dialog>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
::v-deep {
  .hite-form .el-form-item {
    padding-right: 0 !important;
  }
}
</style>
