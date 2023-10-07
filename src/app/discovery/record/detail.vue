<template>
  <div class="container">
    <div class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button type="primary" @click="goBack">返回</hite-button>
        <hite-button type="primary" @click="stop">终止发现</hite-button>
      </div>
      <div class="main-content">
        <hite-collapse v-model="names">
          <hite-form ref="form" :model="record" label-width="100px" :rules="rules">
            <hite-collapse-item title="基本信息" name="1">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="结果名称" prop="name">
                      <hite-input v-model="record.name" maxlength="50" placeholder="请输入"/>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="名称" prop="name">
                      <hite-input v-model="record.label" maxlength="50" placeholder="请输入"/>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="资源类型" prop="metaClass">
                        <meta-resource v-model="record.metaClass"></meta-resource>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="版本" prop="version">
                      <hite-input v-model="record.version" maxlength="50" placeholder="请输入"/>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="执行顺序" prop="sort">
                      <el-input-number v-model="record.sort" :min="-1" :max="999" placeholder="请输入"/>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="24">
                    <hite-form-item label="描述" prop="description">
                      <el-input type="textarea" v-model="record.description"></el-input>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
            </hite-collapse-item>
            
            <hite-collapse-item title="发现信息" name="2">
              aaaaaa
            </hite-collapse-item>
          </hite-form>
        </hite-collapse>
      </div>
    </div>
  </div>
</template>

<script src="./detail.js">
</script>