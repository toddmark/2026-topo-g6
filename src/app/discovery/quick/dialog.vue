<template>
  <hite-dialog :title="'自动发现'" :visible="true" width="1000px" height="80%" :show-close="false"
    :close-on-press-escape="false" :close-on-click-modal="false" destroy-on-close>
    <main class="content">
      <hite-collapse :value="['1', '2']">
        <hite-form ref="form" :model="plan" label-width="120px" :rules="rules">
          <hite-collapse-item title="基本信息" name="1">
            <main class="content">
              <hite-row>
                <hite-col :span="12">
                  <hite-form-item label="发现名称" prop="label">
                    <hite-input v-model="plan.label" disabled/>
                  </hite-form-item>
                  <hite-form-item label="发现模式">
                    <hite-radio-group v-model="plan.mode" :enum="'discovery_mode'" disabled/>
                  </hite-form-item>
                  <hite-form-item label="入库方式">
                    <hite-radio-group v-model="plan.importMode" :enum="'discovery_import_mode'" disabled />
                  </hite-form-item>
                </hite-col>
              </hite-row>
            </main>
          </hite-collapse-item>

          <hite-collapse-item title="发现范围" name="2">
            <main class="content">
              <hite-col :span="12">
                <hite-form-item label="发现范围">
                  <hite-radio-group v-model="plan.method" :enum="'discovery_method'" />
                </hite-form-item>
              </hite-col>
              <hite-col :span="12">
                <hite-form-item v-if="plan.method == 'recursion'" label="发现深度">
                  <el-input-number v-model="plan.depthLimit" :min="2" :max="5" controls-position="right" />
                </hite-form-item>
              </hite-col>
              <hite-col :span="24" :gutter="20">
                <hite-form-item v-if="plan.method == 'direct'" label="生效IP网段" prop="ipRanges">
                  <el-select v-model="plan.ipRanges" multiple allow-create filterable default-first-option
                    placeholder="请输入IP网段"></el-select>
                </hite-form-item>
              </hite-col>
              <hite-col :span="24" :gutter="20">
                <hite-form-item label="发现类型">
                  <el-radio-group v-model="meta">
                    <el-radio label="all">所有</el-radio>
                    <el-radio label="custom">自定义</el-radio>
                  </el-radio-group>
                </hite-form-item>
              </hite-col>
              <hite-col :span="24" :gutter="20">
                <hite-form-item label="资源类型" v-if="meta == 'custom'">
                  <meta-resource v-model="plan.metaClasses" :multiple="true"></meta-resource>
                </hite-form-item>
              </hite-col>
            </main>
          </hite-collapse-item>
        </hite-form>
      </hite-collapse>
    </main>
    <div slot="footer" class="dialog-footer">
      <hite-button @click="close">取消</hite-button>
      <hite-button type="primary" @click="start">开始发现</hite-button>
    </div>
  </hite-dialog>
</template>
<script src="./dialog.js">
</script>