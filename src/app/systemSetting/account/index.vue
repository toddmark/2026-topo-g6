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
            <hite-permission-button
              type="primary"
              permission="sso:account:add"
              actionName="account"
              @click="accountAdd"
              >新增</hite-permission-button
            >
            <hite-permission-button
              type="primary"
              permission="sso:account:del"
              actionName="account"
              @click="accountDelAll"
              >删除</hite-permission-button
            >
            <hite-button type="primary">导入</hite-button>
            <hite-button type="primary">导出</hite-button>
          </template>
          <!-- type:"enum",enum: "account_status" -->
          <template slot-scope="scope" slot="row">
            <div
              :class="changeStatusColor(scope.row.status)"
              style="display: flex; justify-content: left; align-items: center"
            >
              <i
                class="dotClass"
                v-show="scope.row.status == '0'"
                style="
                  background-color: #59e443;
                  width: 10px;
                  height: 10px;
                  border-radius: 50%;
                  margin-right: 5px;
                "
              ></i>
              <i
                class="dotClass"
                v-show="scope.row.status == '1'"
                style="
                  background-color: #e46043;
                  width: 10px;
                  height: 10px;
                  border-radius: 50%;
                  margin-right: 5px;
                "
              ></i>
              <hite-enum
                :value="scope.row.status"
                :enum="'account_status'"
              ></hite-enum>
            </div>
          </template>
        </hite-main-table>

        <hite-dialog
          title="重置密码"
          :visible.sync="dialogVisible"
          width="560px"
          height="336px"
          append-to-body
          destroy-on-close
        >
          <div class="dialog-wrapper">
            <div class="tip">
              <div class="tip-icon">
                <img
                  src="@/icons/img/tips.png"
                  style="width: 16px; height: 16px; vertical-align: middle"
                />
                <span class="tip-content"
                  >格式要求：字母(不区分大小)+数字+特殊字符组合的6-20位密码</span
                >
              </div>
            </div>
            <hite-form
              :model="form"
              :rules="rules"
              label-position="left"
              label-width="80px"
              ref="form"
              class="passwd-content-form"
            >
              <hite-row>
                <hite-form-item label="原始密码" prop="password">
                  <hite-input
                    v-model="form.password"
                    :type="showPwd ? 'text' : 'password'"
                    placeholder="请输入"
                  >
                    <svg-icon
                      :icon-class="showPwd ? 'eye-see' : 'eye-hidden'"
                      slot="suffix"
                      style="width: 16px; height: 16px"
                      :class-name="showPwd ? 'eye-see' : 'eye-hidden'"
                      @click="showPwd = !showPwd"
                    />
                  </hite-input>
                </hite-form-item>
              </hite-row>
              <hite-row>
                <hite-form-item label="更改密码" prop="updatePwd">
                  <hite-input
                    v-model="form.updatePwd"
                    :type="showUpdatePwd ? 'text' : 'password'"
                    placeholder="请输入"
                  >
                    <svg-icon
                      :icon-class="showUpdatePwd ? 'eye-see' : 'eye-hidden'"
                      slot="suffix"
                      style="width: 16px; height: 16px"
                      :class-name="showUpdatePwd ? 'eye-see' : 'eye-hidden'"
                      @click="showUpdatePwd = !showUpdatePwd"
                    />
                  </hite-input>
                </hite-form-item>
              </hite-row>
              <hite-row>
                <hite-form-item label="重复密码" prop="confirmPwd">
                  <hite-input
                    v-model="form.confirmPwd"
                    :type="showConfirmPwd ? 'text' : 'password'"
                    placeholder="请输入"
                  >
                    <svg-icon
                      :icon-class="showConfirmPwd ? 'eye-see' : 'eye-hidden'"
                      slot="suffix"
                      style="width: 16px; height: 16px"
                      :class-name="showConfirmPwd ? 'eye-see' : 'eye-hidden'"
                      @click="showConfirmPwd = !showConfirmPwd"
                    />
                  </hite-input>
                </hite-form-item>
              </hite-row>
            </hite-form>
          </div>
          <div slot="footer" class="dialog-footer">
            <hite-button @click="dialogVisible = false">取消</hite-button>
            <hite-button type="primary" @click="confirmPassword"
              >确定</hite-button
            >
          </div>
        </hite-dialog>

        <!-- <hite-dialog
          destroy-on-close
          title="重置密码"
          :visible.sync="dialogVisible"
          @close="dialogVisible = false"
          width="30%"
          height="40%"
        >
          <div class="passwordAlert">
            ！格式要求：字母(不区分大小)+数字+特殊字符组合的6-20位密码
          </div>
          <hite-form
            ref="form"
            :model="form"
            label-width="100px"
            :rules="rules"
            style="padding-top: 20px"
          >
            <hite-form-item label="原密码" prop="oldPassWord">
              <hite-input
                v-model="form.oldPassWord"
                :type="showPwd ? 'text' : 'password'"
                placeholder="请输入原密码"
              >
                <svg-icon
                  :icon-class="showPwd ? 'eye-see' : 'eye-hidden'"
                  slot="append"
                  style="width: 16px; height: 16px"
                  :class-name="showPwd ? 'eye-see' : 'eye-hidden'"
                  @click="showPwd = !showPwd"
                />
              </hite-input>
            </hite-form-item>
            <hite-form-item label="新密码" prop="newPassWord">
              <hite-input
                v-model="form.newPassWord"
                :type="showPwd1 ? 'text' : 'password'"
                placeholder="请输入原密码"
              >
                <svg-icon
                  :icon-class="showPwd1 ? 'eye-see' : 'eye-hidden'"
                  slot="append"
                  style="width: 16px; height: 16px"
                  :class-name="showPwd1 ? 'eye-see' : 'eye-hidden'"
                  @click="showPwd1 = !showPwd1"
                />
              </hite-input>
            </hite-form-item>
            <hite-form-item label="确认密码" prop="confirmPassWord">
              <hite-input
                v-model="form.confirmPassWord"
                :type="showPwd2 ? 'text' : 'password'"
                placeholder="请输入原密码"
              >
                <svg-icon
                  :icon-class="showPwd2 ? 'eye-see' : 'eye-hidden'"
                  slot="append"
                  style="width: 16px; height: 16px"
                  :class-name="showPwd2 ? 'eye-see' : 'eye-hidden'"
                  @click="showPwd2 = !showPwd2"
                />
              </hite-input>
            </hite-form-item>
          </hite-form>
          <div style="text-align: right; margin: 0">
            <hite-button @click="dialogVisible = false">取消</hite-button>
            <hite-button type="primary" @click="editPassword">确定</hite-button>
          </div>
        </hite-dialog> -->
      </div>
    </div>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss">
.account-container {
  .pagination {
    margin-left: 24px;
    margin-right: 24px;
    display: flex;
    justify-content: flex-end;
  }
}
.passwd-content-form {
  margin-top: 16px;
  padding-left: 20px;
  padding-right: 20px;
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
.content-form {
  margin-top: 24px;
}
</style>