<template>
  <hite-dialog
    class="common-dialog upload-dialog"
    :visible.sync="dialog.visible"
    title="上传"
    width="420px"
    top="9vh"
    @close="close"
  >
    <div class="dialog-wrapper" v-loading="loading">
      <hite-form
        :model="form"
        :rules="rules"
        label-position="right"
        label-width="80px"
        ref="confirmForm"
        class="dialog-form leave-message-entry-form"
      >
        <hite-form-item label="文件" prop="fileName" style="margin-bottom: 3px">
          <a
            class="upload-file"
            style="color: #46a0fc; line-height: 32px"
            @click="onClickUpload"
            >点击上传</a
          >
          <form ref="fileform" style="display: none">
            <input
              type="file"
              accept=".cfg, .txt, .log, .config"
              ref="fileInput"
              @change="fileChange"
            />
          </form>
          <div class="file-list-container">
            <div
              class="file-list"
              v-if="form.fileName != null && form.fileName != ''"
            >
              <i class="el-icon-document"></i>
              <hite-tooltip
                :content="form.fileName"
                effect="dark"
                placement="top"
              >
                <span class="file-name">{{ form.fileName }}</span>
              </hite-tooltip>
              <i class="file-success iconfont">&#xe63a;</i>
              <i class="file-remove iconfont" @click="removeFile">&#xe62f;</i>
            </div>
          </div>
        </hite-form-item>
      </hite-form>
    </div>
    <div
      slot="footer"
      class="dialog-footer"
      v-loading="loading"
      element-loading-text=" "
      element-loading-spinner=" "
    >
      <hite-button type="default" @click="close">取消</hite-button>
      <hite-button @click="confirm">确定</hite-button>
    </div>
  </hite-dialog>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
::v-deep {
  .el-form-item__content {
    display: flex;
    .upload-file {
      white-space: nowrap;
    }
  }
}
.file-list-container {
  flex: 1;
  overflow: hidden;
  margin-left: 20px;
  .file-list {
    max-width: 100%;
    display: inline-flex;
    float: right;
    height: 32px;
    line-height: 32px;
    margin-right: 0;
    .el-icon-document {
      line-height: 32px;
      color: var(--basic-font-color);
    }
    .file-name {
      flex: 1;
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
      margin-right: 2px;
      color: var(--basic-font-color);
    }
    .file-success,
    .file-remove {
      font-size: 12px;
    }
    .file-success {
      display: inline-block;
      color: #52bc47;
    }
    .file-remove {
      display: none;
      color: var(--basic-font-color);
      cursor: pointer;
    }
    &:hover {
      .file-success {
        display: none;
      }
      .file-remove {
        display: inline-block;
      }
    }
  }
}
</style>
