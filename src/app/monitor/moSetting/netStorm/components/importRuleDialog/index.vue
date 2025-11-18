<template>
  <hite-dialog
    class="common-dialog import-rule-dialog"
    :visible="visible"
    :title="title"
    width="1200px"
    top="9vh"
    @close="close"
  >
    <div
      class="dialog-wrapper"
      v-loading="loading"
      element-loading-text="正在导入..."
    >
      <MonacoEditor
        :text.sync="script"
        :options="{
          tabSize: 4,
          readOnly: false,
          language: 'json',
        }"
      />
    </div>
    <span
      slot="footer"
      class="dialog-footer"
      v-loading="loading"
      element-loading-text=" "
      element-loading-spinner=" "
    >
      <div class="upload-btn-container">
        <el-upload
          ref="upload"
          key="upload"
          action="no action"
          :limit="1"
          :auto-upload="false"
          list-type="text"
          accept=".sacf, .json, .txt, .js, .zip"
          :on-change="importFileChanged"
        >
          <hite-button slot="trigger" size="small" type="primary"
            >导入</hite-button
          >
        </el-upload>
      </div>
      <hite-button key="cancel" type="default" @click="close">取消</hite-button>
      <hite-button key="confirm" :loading="cfmBtnLoading" @click="confirm"
        >确定</hite-button
      >
    </span></hite-dialog
  >
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
.import-rule-dialog {
  .dialog-wrapper {
    height: 650px;
    padding: 8px;
  }
  .upload-btn-container {
    height: 30px;
    line-height: 30px;
    margin-right: 8px;
  }
}
</style>
