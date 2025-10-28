<template>
  <hite-dialog
    class="algorithm-dialog"
    title="编辑定位算法"
    :visible="visible"
    width="1200px"
    top="9vh"
    @close="close"
  >
    <div class="dialog-wrapper" v-loading="loading">
      <div>
        <hite-tip
          >入参：alarm(告警信息), storm(风暴快照), deviceList(设备数据),
          linkInstanceList(设备线路数据),
          stormPlayNodeList(风暴历史快照)</hite-tip
        >
      </div>
      <div class="monaco-container">
        <MonacoEditor
          :text.sync="ruleData.ruleScript"
          :options="{
            tabSize: 4,
            readOnly: false,
            language: 'javascript',
          }"
        />
      </div>
    </div>
    <div
      slot="footer"
      class="dialog-footer"
      v-loading="loading"
      element-loading-text=" "
      element-loading-spinner=" "
    >
      <div class="upload-btn-container" key="upload">
        <el-upload
          ref="upload"
          action="no action"
          :limit="1"
          :auto-upload="false"
          list-type="text"
          accept=".txt, .js"
          :on-change="importFileChanged"
        >
          <hite-button slot="trigger" size="small" type="primary"
            >导入</hite-button
          >
        </el-upload>
      </div>
      <hite-button type="default" @click="close">取消</hite-button>
      <hite-button :loading="cfmBtnLoading" @click="saveRuleStormAlgorithm"
        >确定</hite-button
      >
    </div>
  </hite-dialog>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.algorithm-dialog {
  .dialog-wrapper {
    height: 650px;
    padding: 8px;
    display: flex;
    flex-direction: column;
    .monaco-container {
      flex: 1;
      margin-top: 8px;
    }
  }
  .upload-btn-container {
    height: 30px;
    line-height: 30px;
    margin-right: 8px;
  }
}
</style>
