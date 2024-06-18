<template>
    <div class="container pcbAdd-container">
      <section class="main-collapse-wrapper">
        <div class="btns-wrapper">
          <hite-button @click="goback">返回</hite-button>
          <hite-button @click="save">保存</hite-button>
        </div>
        <section class="main-content">
          <hite-form :model="form" :rules="rules" label-position="right" label-width="120px" ref="form" class="content-form">
            <el-tabs type="card">
              <el-tab-pane label="概览">
                <main class="content">
                  <hite-row>
                    <hite-col :span="12">
                      <hite-form-item label="型号" prop="model">
                        <hite-input v-model="form.model"></hite-input>
                      </hite-form-item>
                    </hite-col>
                    <hite-col :span="12">
                      <hite-form-item label="标记">
                        <hite-select
                          v-model="form.flag"
                          enum="system_flag"
                          disabled
                        ></hite-select>
                      </hite-form-item>
                    </hite-col>
                  </hite-row>
                  <hite-row>
                    <hite-col :span="12">
                      <hite-form-item label="资源类型" prop="resourceClass">
                        <meta-resource
                          v-model="form.resourceClass"
                          :root="root"
                          disabled
                        ></meta-resource>
                      </hite-form-item>
                    </hite-col>
                  </hite-row>
                  <hite-row>
                    <hite-col>
                      <hite-form-item label="描述" prop="remark">
                        <hite-input
                          v-model="form.remark"
                          type="textarea"
                          :rows="3"
                          maxlength="255"
                          placeholder="请输入"
                        ></hite-input>
                      </hite-form-item>
                    </hite-col>
                  </hite-row>
                </main>
              </el-tab-pane>
            </el-tabs>
          </hite-form>
        </section>
      </section>
    </div>
  </template>
    
  <script src="./pcbAdd.js">
  </script>
  
  <style lang="scss" scoped>
  .pcbAdd-container {
    .main-content {
      margin-left: -8px;
      margin-right: -8px;
    }
    .content-form {
      height: 100%;
    }
    ::v-deep {
      .el-tabs__content {
        height: calc(100% - 41px);
        overflow: auto;
      }
    }
  }
  </style>
  