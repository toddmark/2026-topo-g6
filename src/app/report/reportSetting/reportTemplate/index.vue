<template>
  <div class="container reportTemplate-container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table ref="table" v-model="tableConfig" :page="page" @load="getReportTemplateList">
          <template #headers>
            <hite-button key="delete" permission="report:template:del" @click="batchDelReportTemplate">删除</hite-button>
            <hite-button key="import" permission="report:template:add" @click="openImport">导入</hite-button>
          </template>
          <template v-slot:row="data">
            <!-- <template v-if="data.column.name == 'flag'">
              {{ data.row.flag == '0'? '系统': data.row.createdBy }}
            </template> -->
          </template>
        </hite-main-table>
      </div>
    </div>
    <hite-dialog title="预览" :visible.sync="dialogPreviewVisible" width="60%" @close="dialogPreviewVisible = false">
      <div class="dialog-wrapper">
        <hite-img :code="this.previewCode" v-if="dialogPreviewVisible" style="height: 100%; width: 100%;" />
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="dialogPreviewVisible = false">关闭</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog title="导入" :visible.sync="dialogImportVisible" width="30%" @close="dialogImportVisible = false">
      <hite-form
        :model="importForm"
        :rules="importRules"
        label-position="right"
        label-width="80px"
        ref="importForm"
        class="dialog-form"
      >
        <hite-form-item label="附件" prop="fileName">
          <a style="color: #46a0fc; line-height: 32px" @click="uploadFile"
            >点击上传</a>
          <form ref="fileform" style="display: none">
            <input type="file" ref="fileInput" accept=".zip, .7z, .rar" @change="fileChange" />
          </form>
          <div
            class="file-list"
            v-if="importForm.fileName != null && importForm.fileName != ''"
          >
            <i class="el-icon-document"></i>
            <span>{{ importForm.fileName }}</span>
            <div class="file-status clearfix">
              <i class="file-success iconfont">&#xe63a;</i>
              <i class="file-remove iconfont" @click="removeFile">&#xe62f;</i>
            </div>
          </div>
        </hite-form-item>
      </hite-form>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="dialogImportVisible = false">取消</hite-button>
        <hite-button @click="confirmImport" :loading="importLoading">确定</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss">
  .reportTemplate-container {

    .node-btns {
      font-size: 16px;
      .btn-icon {
        padding: 3px 3px;
      }
    }

  }
</style>
<style lang="scss" scoped>
.dialog-wrapper {
  max-height: 600px;
  overflow: auto;
  display: flex;
  flex-direction: column;
  padding: 20px;
  background: #fff;
  .echarts-container {
    width: 100%;
    position: relative;
  }
  .wd-table-wrapper {
    height: 100%;
    overflow: auto;
  }
}
.file-list {
  height: 32px;
  line-height: 32px;
  margin-right: 5px;
  color: var(--basic-font-color);
  .file-status {
    float: right;
    .file-success, .file-remove {
      font-size: 12px;
    }
    .file-success {
      display: inline-block;
      color: #52BC47;
    }
    .file-remove {
      display: none;
      color: #606266;
      cursor: pointer;
    }
  }
  &:hover {
    .file-status {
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
