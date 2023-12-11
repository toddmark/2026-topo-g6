<template>
  <div class="container reportTemplateEdit-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button type="primary" @click="goback">返回</hite-button>
        <hite-button type="primary" @click="save">保存</hite-button>
        <hite-permission-button type="primary" permission="report:template:add" @click="reportTemplateAdd">新增</hite-permission-button>
        <hite-permission-button type="primary" permission="report:template:view" @click="previewReportTemplate">预览</hite-permission-button>
        <hite-button type="primary" @click="downloadReportTemplate">导出</hite-button>
      </div>
      <section class="main-content">
        <hite-form :model="form" :rules="rules" label-position="right" label-width="120px" ref="form" class="content-form">
          <hite-collapse>
            <hite-collapse-item title="基本信息" name="1">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="模板名称" prop="name">
                      <hite-input v-model="form.name" placeholder="请输入"></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="标记">
                      <hite-select v-model="form.flag" enum="system_flag" disabled></hite-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="模板版本" prop="version">
                      <hite-input v-model="form.version" placeholder="请输入"></hite-input>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-form-item label="描述" prop="description">
                    <hite-input v-model="form.description" type="textarea" placeholder="请输入"></hite-input>
                  </hite-form-item>
                </hite-row>
              </main> 
            </hite-collapse-item>
          </hite-collapse>
        </hite-form>
      </section>
    </section>
    <hite-dialog title="预览" :visible.sync="dialogPreviewVisible" width="70%" height="70%">
      <div class="dialog-wrapper">
        <div class="preview-img">
          <img :src="'ops/api/v1/icon/download/' + this.form.fileCode" v-if="dialogPreviewVisible" style="height: 100%; width: 100%;" />
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="dialogPreviewVisible = false">关闭</hite-button>
      </div>
    </hite-dialog>
</div>

</template>

<script src="./reportTemplateEdit.js">

</script>

<style lang="scss" scoped>
  .reportTemplateEdit-container {
    .text-content {
      display: inline-block;
      white-space: nowrap;
      font-size: 14px;
    }
  }
  .dialog-wrapper {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    padding: 20px 40px;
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
  
  
</style>