<template>
  <hite-dialog
    :title="title"
    :visible="visible"
    width="560px"
    height="336px"
    @close="close"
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
        label-position="left"
        label-width="80px"
        ref="form"
        class="passwd-content-form"
      >
        <hite-row>
          <hite-form-item label="原始密码" prop="oldPwd">
            <hite-input-password
              v-model="form.oldPwd"
              placeholder="请输入"
              :maxlength="255"
            ></hite-input-password>
          </hite-form-item>
        </hite-row>
        <hite-row>
          <hite-form-item label="更改密码" prop="newPwd">
            <hite-input-password
              v-model="form.newPwd"
              placeholder="请输入"
              :maxlength="255"
            ></hite-input-password>
          </hite-form-item>
        </hite-row>
        <hite-row>
          <hite-form-item label="重复密码" prop="confirmedPwd">
            <hite-input-password
              v-model="form.confirmedPwd"
              placeholder="请输入"
              :maxlength="255"
            ></hite-input-password>
          </hite-form-item>
        </hite-row>
      </hite-form>
    </div>
    <div slot="footer" class="dialog-footer">
      <hite-button @click="close">取消</hite-button>
      <hite-button :loading="cfmBtnLoading" @click="confirm">确定</hite-button>
    </div>
  </hite-dialog>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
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
</style>
