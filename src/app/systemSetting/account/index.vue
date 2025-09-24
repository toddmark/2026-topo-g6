<template>
  <div class="container account-container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table
          ref="table"
          v-model="tableConfig"
          :page="page"
          @load="loadPage"
        >
          <template #headers>
            <hite-button
              permission="sso:account:add"
              key="add"
              @click="accountAdd"
              >新增</hite-button
            >
            <hite-button
              permission="sso:account:del"
              key="del"
              @click="accountDelAll"
              >删除</hite-button
            >
            <upload-excel
              v-permission="['sso:account:add']"
              key="import"
              class="import-btn"
              :onSuccess="importSuccess"
              btnText="导入"
            >
              <hite-button :loading="importBtnLoading">导入</hite-button>
            </upload-excel>
            <hite-button
              key="export"
              permission="sso:account:add"
              class="export-btn"
              @click="exportResource"
              :loading="exportResourceLoading"
            >导出</hite-button
            >
          </template>
          <template slot-scope="scope" slot="row">
            <span
              v-if="scope.column.name === 'status'"
              :class="changeStatusColor(scope.row.status)"
            >
              <hite-enum
                :value="scope.row.status"
                :enum="'sso_account_status'"
              ></hite-enum>
            </span>
            <hite-cell-tooltip
              v-else-if="scope.column.name === 'pwdExpired'"
              :class="pwdExpiredCls(scope.row)"
              :value="__formatTime(scope.row.pwdExpired, 'YYYY-MM-DD HH:mm:ss')"
            />
            <span v-if="scope.column.name === 'tokenSeconds'">
              {{scope.row.tokenSeconds===0?'永久':(scope.row.tokenSeconds>0?(scope.row.tokenSeconds+'秒'):'未启用')}}
            </span>
          </template>
        </hite-main-table>

        <hite-dialog
          title="重置密码"
          :visible.sync="dialogVisible"
          width="560px"
          height="336px"
          destroy-on-close
          @close="closeResetDialog"
        >
          <div class="dialog-wrapper dialog-form">
            <div class="tip">
              <div class="tip-icon">
                <img
                  src="@/icons/img/tips.png"
                  style="width: 16px; height: 16px; vertical-align: middle"
                />
                <span class="tip-content"
                  >格式要求：8-20位,含有大写字母、小写字母和特殊字符,且不能有连续数字</span
                >
              </div>
            </div>
            <hite-form
              :model="form"
              :rules="rules"
              label-position="right"
              label-width="110px"
              ref="form"
              class="passwd-content-form"
            >
              <hite-row>
                <hite-col :span="24">
                  <hite-form-item label="密码" prop="password">
                    <hite-input-password
                      v-model="form.password"
                      placeholder="请输入"
                      :maxlength="255"
                    ></hite-input-password>
                  </hite-form-item>
                </hite-col>
                <hite-col :span="24">
                  <hite-form-item label="密码过期时间" prop="pwdExpired">
                    <div class="time">
                      <hite-date-picker
                        v-model="form.pwdExpired"
                        :picker-options="timePickerOptions"
                        type="datetime"
                        format="yyyy-MM-dd HH:mm:ss"
                        value-format="timestamp"
                        default-time="23:59:59"
                        :placeholder="'请选择时间'"
                        class="time-picker"
                        now-btn-hidden
                      >
                      </hite-date-picker>
                    </div>
                  </hite-form-item>
                </hite-col>
                <hite-col :span="24">
                  <hite-form-item label="原密码过期时间" prop="lastPwdExpired">
                    <div class="time">
                      <hite-input v-model="form.lastPwdExpired" disabled />
                    </div>
                  </hite-form-item>
                </hite-col>
              </hite-row>
            </hite-form>
          </div>
          <div slot="footer" class="dialog-footer">
            <hite-button type="default" @click="closeResetDialog">取消</hite-button>
            <hite-button :loading="cfmLoading" @click="confirmPassword">确定</hite-button
            >
          </div>
        </hite-dialog>

        <import-dialog
          v-if="importDialogConfig.visible"
          :visible="importDialogConfig.visible"
          :tableConfig="importDialogConfig.tableConfig"
          :list="importDialogConfig.list"
          @close="closeImportDialog"
        ></import-dialog>

        <hite-dialog
          title="设置TOKEN有效期"
          :visible.sync="tokenSettingDialogVisible"
          width="560px"
          height="336px"
          destroy-on-close
          @close="closeTokenSettingDialog"
        >
          <div class="dialog-wrapper dialog-form">
            <div class="tip">
              <div class="tip-icon">
                <img src="@/icons/img/tips.png" style="width: 16px; height: 16px; vertical-align: middle" />
                <span class="tip-content">-1: 不启用, 0: 不限期, >0: 有效期秒数</span>
              </div>
            </div>
            <hite-form
              :model="tokenSettingForm"
              :rules="tokenSettingRules"
              label-position="right"
              label-width="110px"
              ref="tokenSettingForm"
              class="token-setting-content-form"
            >
              <hite-row>
                <hite-col :span="24">
                  <hite-form-item label="有效期" prop="tokenSeconds">
                    <hite-input-number :precision="0" :min="-1" v-model="tokenSettingForm.tokenSeconds"></hite-input-number>
                  </hite-form-item>
                </hite-col>
              </hite-row>
            </hite-form>
          </div>
          <div slot="footer" class="dialog-footer">
            <hite-button type="default" @click="closeTokenSettingDialog">取消</hite-button>
            <hite-button :loading="cfmLoading" @click="saveTokenSeconds">确定</hite-button>
          </div>
        </hite-dialog>

        <hite-dialog
          title="生成TOKEN"
          :visible.sync="generateTokenDialogVisible"
          width="560px"
          height="336px"
          destroy-on-close
          @close="closeGenerateTokenDialog"
        >
          <div class="dialog-wrapper dialog-form">
            <span>{{generateTokenForm.token}}</span>
          </div>
          <div slot="footer" class="dialog-footer">
            <hite-button @click="copyToken">复制TOKEN</hite-button>
            <hite-button type="default" @click="closeGenerateTokenDialog">关闭</hite-button>
          </div>
        </hite-dialog>
      </div>
    </div>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss">
.account-container {
  .passwd-content-form {
    margin-top: 16px;
    padding-left: 20px;
    padding-right: 20px;
  }
}
</style>

<style lang="scss" scoped>
.passwd-content-form,.token-setting-content-form {
  margin-top: 16px;
  padding-left: 20px;
  padding-right: 20px;
}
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
.tip {
  margin-left: -8px;
  margin-right: -8px;
  .tip-icon {
    height: 48px;
    line-height: 48px;
    padding: 0 16px;
    background: rgba(20, 123, 244, 0.3);
    border-radius: 2px 2px 2px 2px;
    .tip-content {
      margin-left: 8px;
      font-size: 14px;
      font-weight: 400;
      color: #39adff;
    }
  }
}
.tip-avatar {
  position: relative;
  width: 120px;
  height: 120px;
  margin-left: auto;
  margin-right: auto;
  .user-avatar {
    width: 100%;
    height: 100%;
    border-radius: 50%;
    overflow: hidden;
  }
  .user-sub-avatar {
    width: 36px;
    height: 36px;
    border-radius: 18px;
    overflow: hidden;
    position: absolute;
    right: 0;
    bottom: 0;
  }
}
</style>
