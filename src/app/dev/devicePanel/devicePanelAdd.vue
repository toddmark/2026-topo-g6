<template>
    <div class="container devicePanelAdd-container">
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
                      <hite-form-item label="面板标识" prop="name">
                        <hite-input v-model="form.name" placeholder="请输入" maxlength="20"></hite-input>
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
                      <hite-form-item label="面板名称" prop="label">
                        <hite-input
                          v-model="form.label"
                          placeholder="请输入"
                          maxlength="50"
                        ></hite-input>
                      </hite-form-item>
                    </hite-col>
                    <hite-col :span="12">
                      <hite-form-item label="面板类型" prop="panelType">
                        <hite-select v-model="form.panelType" :options="panelTypeOptions" placeholder="请选择"></hite-select>
                      </hite-form-item>
                    </hite-col>
                  </hite-row>
                  <hite-row v-if="resourceIdArr == null || resourceIdArr.length == 0">
                    <hite-col :span="12">
                      <hite-form-item label="资源类型" prop="resourceClass">
                      <!-- <hite-select v-model="form.manufacturer" enum="network_manufacturer" placeholder="请选择" clearable @change="manufacturerChange"></hite-select> -->
                      <hite-select v-model="form.resourceClass" :options="resourceClassOptions"></hite-select>
                    </hite-form-item>
                    </hite-col>
                    <hite-col :span="12">
                      <hite-form-item label="型号" prop="model">
                        <resource-model v-model="form.model" :multiple="true" :manufacturer="form.resourceClass"></resource-model>
                      </hite-form-item>
                    </hite-col>
                  </hite-row>
                  <hite-row v-if="form.resourceClass == null || form.resourceClass == ''">
                    <hite-col :span="12">
                      <hite-form-item label="资源名称" prop="resourceIds">
                        <resource-picker v-model="resourceIdArr" :meta="root" :multiple="true" @change="resourceChange"></resource-picker>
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
    
  <script src="./devicePanelAdd.js">
  </script>
  
  <style lang="scss" scoped>
  .devicePanelAdd-container {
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
  