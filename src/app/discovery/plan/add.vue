<template>
  <div class="container">
    <div class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button type="primary" @click="goBack">返回</hite-button>
        <hite-button type="primary" @click="save">保存</hite-button>
      </div>
      <div class="main-content">
        <hite-collapse>
          <hite-form ref="form" :model="plan" label-width="150px" :rules="rules">
            <hite-collapse-item title="基本信息" name="1">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="发现名称" prop="label">
                      <hite-input v-model="plan.label" maxlength="50" placeholder="请输入" />
                    </hite-form-item>
                    <hite-form-item label="发现模式">
                      <hite-radio-group v-model="plan.mode" :enum="'discovery_mode'" />
                    </hite-form-item>
                    <hite-form-item label="入库方式">
                      <hite-radio-group v-model="plan.importMode" :enum="'discovery_import_mode'" />
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <div style="width: 300px; height: 100px">
                      <hite-lottie :options="radar" />
                    </div>
                  </hite-col>
                </hite-row>
              </main>
            </hite-collapse-item>

            <hite-collapse-item title="发现范围" name="2">
              <main class="content">
                <hite-col :span="12">
                  <hite-form-item label="发现方式">
                    <hite-radio-group v-model="plan.method" :enum="'discovery_method'" />
                  </hite-form-item>
                </hite-col>
                <hite-col :span="12">
                  <hite-form-item v-if="plan.method == 'recursion'" label="发现深度">
                    <el-input-number v-model="plan.depthLimit" :min="2" :max="5" controls-position="right" />
                  </hite-form-item>
                </hite-col>
                <hite-col :span="24" :gutter="20">
                  <hite-form-item v-if="plan.method == 'recursion'" label="生效IP网段">
                    <hite-ip-range v-model="plan.ipRanges" :multiple="true"></hite-ip-range>
                  </hite-form-item>
                  <hite-form-item v-else label="生效IP网段" prop="ipRanges">
                    <hite-ip-range v-model="plan.ipRanges" :multiple="true"></hite-ip-range>
                  </hite-form-item>
                  <hite-form-item label="排除IP网段">
                    <hite-ip-range v-model="plan.excludeIpRanges" :multiple="true"></hite-ip-range>
                    <!-- <el-select v-model="plan.excludeIpRanges" multiple allow-create filterable default-first-option placeholder="请输入IP网段"></el-select> -->
                  </hite-form-item>
                </hite-col>
                <hite-col :span="24" style="display: flex;">
                    <hite-form-item label="资源类型">
                      <hite-radio-group v-model="meta"
                        :options="[{ value: 'all', label: '所有' }, { value: 'custom', label: '自定义' }]">
                      </hite-radio-group>
                    </hite-form-item>
                    <hite-form-item label="" label-width="0px" v-if="meta == 'custom'" prop="metaClasses" style="width: calc(100% - 312px)">
                      <meta-resource v-model="plan.metaClasses" :multiple="true"></meta-resource>
                    </hite-form-item>
                </hite-col>
                <hite-col :span="24" :gutter="20">
                  <hite-form-item label="排除类型">
                    <meta-resource v-model="plan.excludeMetaClasses" :multiple="true"></meta-resource>
                  </hite-form-item>
                </hite-col>
              </main>
            </hite-collapse-item>
          </hite-form>
        </hite-collapse>
      </div>
    </div>
  </div>
</template>

<script src="./add.js">
</script>