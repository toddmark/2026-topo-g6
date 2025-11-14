<template>
  <hite-dialog
    :title="title"
    :visible="visible"
    width="560px"
    top="20vh"
    @close="close"
  >
    <div class="dialog-wrapper" v-loading="loading">
      <div class="form-container">
        <hite-form ref="form" :model="form" @submit.native.prevent>
          <div class="block">
            <hite-form-item
              class="switch-form-item"
              label="未授权IP"
              label-width="90px"
              prop="ipAccess"
            >
              <hite-switch
                v-model="form.ipAccess"
                active-text="开启"
                inactive-text="关闭"
              >
              </hite-switch>
            </hite-form-item>
            <hite-form-item
              class="alarm-input-form-item"
              label="告警等级"
              label-width="72px"
              prop="ipAccessAlertLevel"
              key="ipAccessAlertLevel"
              iStyle="padding-right: 0"
            >
              <alarm-input v-model="form.ipAccessAlertLevel" />
            </hite-form-item>
          </div>

          <div class="block">
            <hite-form-item
              class="switch-form-item"
              label="IP-MAC变更"
              label-width="90px"
              prop="macBinding"
            >
              <hite-switch
                v-model="form.macBinding"
                active-text="开启"
                inactive-text="关闭"
              >
              </hite-switch>
            </hite-form-item>
            <hite-form-item
              class="alarm-input-form-item"
              label="告警等级"
              label-width="72px"
              prop="macBindingAlertLevel"
              key="macBindingAlertLevel"
              iStyle="padding-right: 0"
            >
              <alarm-input v-model="form.macBindingAlertLevel" />
            </hite-form-item>
          </div>

          <div class="block">
            <hite-form-item
              class="switch-form-item"
              label-width="90px"
              label="接入端口变更"
              prop="portBinding"
            >
              <hite-switch
                v-model="form.portBinding"
                active-text="开启"
                inactive-text="关闭"
              >
              </hite-switch>
            </hite-form-item>
            <hite-form-item
              class="alarm-input-form-item"
              label="告警等级"
              label-width="72px"
              prop="portBindingAlertLevel"
              key="portBindingAlertLevel"
              iStyle="padding-right: 0"
            >
              <alarm-input v-model="form.portBindingAlertLevel" />
            </hite-form-item>
          </div>

          <div>
            <hite-form-item
              class="notice-method-form-item"
              label="通知方式"
              label-width="88px"
              prop="noticeMethodId"
              key="noticeMethodId"
            >
              <hite-select
                v-model="form.noticeMethodId"
                :options="noticeMethodOptions"
                placeholder="请选择"
                clearable
                filterable
                default-first-option
              ></hite-select>
            </hite-form-item>
          </div>
        </hite-form>
      </div>
    </div>
    <div
      slot="footer"
      class="dialog-footer"
      v-loading="loading"
      element-loading-text=" "
      element-loading-spinner=" "
    >
      <hite-button type="default" @click="close">关闭</hite-button>
      <hite-button :loading="cfmBtnLoading" @click="confirm">确认</hite-button>
    </div>
  </hite-dialog>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.dialog-wrapper {
  padding: 8px;
}

.keywords-input {
  width: 300px;
  .search-suffix {
    cursor: pointer;
    .iconfont {
      width: 14px;
      height: 14px;
      opacity: 0.6;
      filter: alpha(opacity=60);
    }
  }
}

.btns {
  height: 32px;
}

::v-deep {
  .hite-form {
    .el-form-item {
      padding-right: 0 !important;
      margin-right: 0;
      margin-bottom: 10px;
    }
    .switch-form-item {
      .el-form-item__label {
        line-height: 22px;
        text-align: left;
        padding-right: 0;
      }
      .el-form-item__content {
        line-height: 22px;
      }
    }
    .alarm-input-form-item {
      .el-form-item__label {
        line-height: 24px;
        text-align: left;
        padding-right: 0;
      }
      .el-radio-group .el-radio .el-radio__label {
        line-height: 24px;
        height: 24px;
      }
      .el-radio-group .el-radio .el-radio__input {
        line-height: 24px;
        height: 24px;
      }
    }
    .notice-method-form-item {
      margin-bottom: 0;
      margin-top: 8px;
      .el-form-item__content {
        width: 400px;
      }
    }
  }
}

.block {
  background: var(--alarm-chart-head-bg);
  border-radius: 4px;
  padding: 16px 24px 6px 24px;
  margin-top: 8px;
  &:first-child {
    margin-top: 0;
  }
}
</style>
