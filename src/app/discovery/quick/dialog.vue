<template>
  <hite-dialog :title="'自动发现'" :visible="true" width="1000px" height="80%" :show-close="false"
    :close-on-press-escape="false" :close-on-click-modal="false" destroy-on-close>
    <div style="padding:2px 12px 2px 12px;">
      <hite-collapse>
        <hite-form ref="form" :model="params" label-width="120px" :rules="rules">
          <hite-collapse-item title="基本信息" name="1">
            <main class="content" style="padding:12px 1px 1px 1px;">
              <hite-row>
                <hite-col :span="12">
                  <hite-form-item label="发现名称">
                    <hite-input v-model="params.label" disabled />
                  </hite-form-item>
                  <hite-form-item label="采集器">
                    <sampling-select v-model="params.samplingAppId"/>
                  </hite-form-item>
                  <hite-form-item label="发现模式">
                    <hite-radio-group v-model="params.mode" :enum="'discovery_mode'" disabled />
                  </hite-form-item>
                  <hite-form-item label="入库方式">
                    <hite-radio-group v-model="params.importMode" :enum="'discovery_import_mode'" />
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
            <main class="content" style="padding:12px 1px 1px 1px;">
              <hite-col :span="11">
                <hite-form-item label="发现范围">
                  <hite-radio-group v-model="params.method" :enum="'discovery_method'" disabled />
                </hite-form-item>
              </hite-col>
              <hite-col :span="11">
                <hite-form-item v-if="params.method == 'recursion'" label="发现深度">
                  <el-input-number v-model="params.depthLimit" :min="2" :max="5" controls-position="right" />
                </hite-form-item>
              </hite-col>
              <hite-col :span="22" :gutter="20">
                <hite-form-item v-if="params.method == 'direct'" label="生效IP网段" prop="ipRanges">
                  <!-- <el-select v-model="params.ipRanges" multiple allow-create filterable default-first-option
                    placeholder="请输入IP网段" :disabled="mode != 'meta'"></el-select> -->
                    <hite-ip-range v-model="params.ipRanges" :multiple="true" :disabled="mode != 'meta'"></hite-ip-range>
                </hite-form-item>
              </hite-col>
              <hite-col :span="22" :gutter="20">
                <hite-form-item label="发现类型">
                  <hite-radio-group :value="'custom'" :options="[{ value: 'all', label: '所有' }, { value: 'custom', label: '自定义' }]"
                    disabled>
                  </hite-radio-group>
                </hite-form-item>
              </hite-col>
              <hite-col :span="22" :gutter="20">
                <hite-form-item label="资源类型">
                  <meta-resource v-model="params.metaClasses" :multiple="true" disabled></meta-resource>
                </hite-form-item>
              </hite-col>
            </main>
          </hite-collapse-item>
        </hite-form>
      </hite-collapse>
    </div>
    <div slot="footer" class="dialog-footer">
      <hite-button @click="close">取消</hite-button>
      <hite-button type="primary" @click="start">开始发现</hite-button>
    </div>
  </hite-dialog>
</template>
<script src="./dialog.js">
</script>