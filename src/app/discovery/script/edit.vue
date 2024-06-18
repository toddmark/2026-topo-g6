<template>
  <div class="container">
    <div class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button @click="goBack">返回</hite-button>
        <hite-button :disabled="!unsave" @click="save">保存</hite-button>
      </div>
      <div class="main-content">
        <hite-collapse>
          <hite-form ref="form" :model="discovery" label-width="100px" :rules="rules">
            <hite-collapse-item title="基本信息" name="1">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="标识" prop="name">
                      <hite-input v-model="discovery.name" maxlength="50" placeholder="请输入" :readonly="true"/>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="名称" prop="name">
                      <hite-input v-model="discovery.label" maxlength="50" placeholder="请输入"/>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="资源类型" prop="metaClass" :readonly="true">
                      <meta-resource v-model="discovery.metaClass"></meta-resource>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="版本" prop="version">
                      <hite-input v-model="discovery.version" maxlength="50" placeholder="请输入"/>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="执行类型" prop="version">
                      <hite-select v-model="discovery.type" :enum="'discovery_script_type'" placeholder="请输入"/>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="执行顺序" prop="version">
                      <el-input-number v-model="discovery.sort" :min="-1" :max="999" controls-position="right" placeholder="请输入"/>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                </hite-row>
                <hite-row>
                  <hite-col :span="24">
                    <hite-form-item label="描述" prop="description">
                      <el-input type="textarea" v-model="discovery.description"></el-input>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main>
            </hite-collapse-item>
            
            <hite-collapse-item title="脚本" name="2">
              <main class="content">
                <hite-row>
                  <hite-col :span="24">
                    <editor v-model="discovery.script" @init="editorInit" lang="java" theme="eclipse" min-width="1000" height="600"
                      :options="{ tabSize: 2 }">
                    </editor>
                  </hite-col>
                </hite-row>
              </main>
            </hite-collapse-item>
          </hite-form>
        </hite-collapse>
      </div>
    </div>
  </div>
</template>

<script src="./edit.js">
</script>