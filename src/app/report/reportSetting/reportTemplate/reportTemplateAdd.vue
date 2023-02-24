<template>
  <div class="container reportTemplateAdd-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button type="primary" @click="goback">返回</hite-button>
        <hite-button type="primary" @click="save">保存</hite-button>
      </div>
      <section class="main-content">
        <hite-form :model="form" :rules="rules" label-position="right" label-width="120px" ref="form" class="content-form">
          <hite-collapse v-model="activeNames">
            <hite-collapse-item title="基本信息" name="1">
              <main class="content"> 
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="模板名称" prop="name">
                      <hite-input v-model="form.name" placeholder="请输入"></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="模板版本" prop="version">
                      <hite-input v-model="form.version" placeholder="请输入"></hite-input>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="模板来源" prop="source">
                      <hite-select v-model="form.source" enum="report_temp_source" placeholder="请选择"></hite-select>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="标记">
                      <hite-select v-model="form.flag" enum="system_flag" disabled></hite-select>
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
            <hite-collapse-item title="模板内容" name="2">
              <main class="content">
                <hite-row>
                  <hite-form-item label="模板内容" prop="file">
                    <editor v-model="form.file" @init="editorInit" :options="editorOption" lang="xml" theme="chrome" height="400"></editor>
                  </hite-form-item>
                </hite-row>
              </main>
            </hite-collapse-item>
          </hite-collapse>
        </hite-form>
      </section>
    </section> 
</div>

</template>

<script src="./reportTemplateAdd.js">

</script>

<style lang="scss" scoped>
  .reportTemplateAdd-container {
    .btns-wrapper {
      margin-bottom: 12px;
    }
  }
  .dialog-wrapper {
    height: 100%;
    display: flex;
    flex-direction: column;
  }
  
  .table_first {
      color: #1890FF;
  }
  
</style>