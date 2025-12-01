<template>
  <hite-dialog
    class="common-dialog"
    :title="title"
    :visible="visible"
    width="400px"
    height="80%"
    top="35vh"
    @close="close"
  >
    <div class="dialog-wrapper">
      <div class="alarm-tips-wrapper">
        <div class="alarm-tips">
          <div class="alarm-tips-question">
            <span class="text">{{ tip }}</span>
          </div>
          <div class="alarm-tips-is-delete">
            <span class="text" @click="clickDeleteTip">恢复后删除告警信息</span>
            <hite-checkbox
              class="checkbox-is-delete"
              v-model="form.deleted"
            ></hite-checkbox>
          </div>
        </div>
      </div>
    </div>
    <div slot="footer" class="dialog-footer">
      <hite-button key="close" type="default" @click="close">取消</hite-button>
      <hite-button :loading="confirmLoading" key="confirm" @click="confirm"
        >确定</hite-button
      >
    </div>
  </hite-dialog>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
::v-deep {
  .hite-form {
    padding-left: 50px;
    padding-top: 15px;
  }
}

.alarm-tips-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding-top: 20px;
  padding-bottom: 15px;
  color: var(--basic-font-color);
}

.alarm-tips-question {
  line-height: 22px;
}

.alarm-tips-is-delete {
  line-height: 22px;
  display: flex;
  align-items: center;
  .text {
    cursor: pointer;
    user-select: none;
  }
}

.checkbox-is-delete {
  margin-left: 4px;
}
</style>
