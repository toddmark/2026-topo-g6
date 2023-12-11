<template>
  <div class="container reportTemplate-container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table ref="table" v-model="tableConfig" :page="page" @load="getReportTemplateList">
          <template #headers>     
            <hite-permission-button type="primary" permission="report:template:del" @click="batchDelReportTemplate">删除</hite-permission-button>
            <hite-button type="primary" @click="openImport">导入</hite-button>
          </template>
        </hite-main-table>
      </div>
    </div>
    <hite-dialog title="预览" :visible.sync="dialogPreviewVisible" width="80%" height="80%">
      <div class="dialog-wrapper">
        <div class="echarts-container">
          <grid-layout
            :layout.sync="layout"
            :col-num="colNum"
            :row-height="rowHeight"
            :vertical-compact="false"
            :use-css-transforms="true"
            :is-draggable="false"
            :is-resizable="false"
            :margin="[0, 0]"
            >
            <grid-item v-for="(item, index) in layout"
              :x="item.x"
              :y="item.y"
              :w="item.w"
              :h="item.h"
              :i="item.i"
              :key="item.i">
              <span v-if="elements[index].type=='text'">这是文字</span>
              <pie-chart :data="elements[index]" :index="index" :chartHeight="rowHeight * item.h" :chartWidth="colWidth * item.w" v-else-if="elements[index].type=='pieChart'"/>
              <bar-chart :data="elements[index]" :index="index" :chartHeight="rowHeight * item.h" :chartWidth="colWidth * item.w" v-else-if="elements[index].type=='barChart'"/>
              <line-chart :data="elements[index]" :index="index" :chartHeight="rowHeight * item.h" :chartWidth="colWidth * item.w" v-else-if="elements[index].type=='lineChart'"/>
              <div v-if="elements[index].type=='table'" class="wd-table-wrapper">
                <hite-static-table ref="accountTable" :value="[]" :config="elements[index].tableConfig">
                </hite-static-table>
              </div>
            </grid-item>
          </grid-layout>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="dialogPreviewVisible = false">关闭</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog title="导入" :visible.sync="dialogImportVisible" width="30%">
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
        <hite-button @click="dialogImportVisible = false">取消</hite-button>
        <hite-button type="primary" @click="confirmImport">确定</hite-button>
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
  height: 100%;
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