<template>
  <hite-dialog :title="'自动发现'" :visible="visible" width="1000px" height="80%" @close="close">
    <div style="padding:2px 12px 2px 12px;">
      <hite-collapse>
        <hite-form ref="form" :model="params" label-width="120px" :rules="rules">
          <hite-collapse-item title="基本信息" name="1">
            <main class="content" style="padding:12px 1px 1px 1px;">
              <hite-row>
                <hite-col :span="12">
                  <hite-form-item label="发现名称" prop="label">
                    <hite-input v-model="params.label" />
                  </hite-form-item>
                  <hite-form-item label="采集器">
                    <sampling-select v-model="params.samplingAppId" />
                  </hite-form-item>
                  <!-- <hite-form-item label="发现模式">
                    <hite-radio-group v-model="params.mode" :enum="'discovery_mode'" />
                  </hite-form-item> -->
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
              <hite-col :span="12">
                <hite-form-item label="发现方式" prop="method" key="method">
                  <hite-radio-group v-model="params.method" :enum="'discovery_method'" :disabled="disabled" @change="onMethodChange"/>
                </hite-form-item>
              </hite-col>
              <hite-col :span="12">
                <hite-form-item v-if="params.method == 'recursion'" label="发现深度" prop="depthLimit" key="depthLimit">
                  <el-input-number v-model="params.depthLimit" :min="2" :max="5" controls-position="right"  :disabled="disabled"/>
                </hite-form-item>
              </hite-col>
              <hite-col :span="24">
                <hite-form-item v-if="params.method == 'direct'" label="生效IP网段" prop="ipRanges">
                  <hite-ip-range v-model="params.ipRanges" :multiple="true" :disabled="disabled"></hite-ip-range>
                </hite-form-item>
                <hite-form-item v-else label="生效IP网段" key="ipRanges">
                  <hite-ip-range v-model="params.ipRanges" :multiple="true" :disabled="disabled"></hite-ip-range>
                </hite-form-item>
                <hite-form-item v-if="params.method != 'recursion'" label="排除IP网段" prop="excludeIpRanges" key="excludeIpRanges">
                  <hite-ip-range v-model="plan.excludeIpRanges" :multiple="true" :disabled="disabled"></hite-ip-range>
                </hite-form-item>
              </hite-col>
              <hite-col :span="24" style="display: flex;">
                <hite-form-item label="资源类型" prop="meta" key="meta">
                  <hite-radio-group v-model="params.meta"
                    :options="[{ value: 'all', label: '所有' }, { value: 'custom', label: '自定义' }]"  :disabled="metaDisabled">
                  </hite-radio-group>
                </hite-form-item>
                <hite-form-item label="" label-width="0px" v-if="params.meta == 'custom'" style="width: calc(100% - 282px)" prop="metaClasses" key="metaClasses">
                  <meta-resource v-model="params.metaClasses" :multiple="true" :disabled="metaClassesDisabled"></meta-resource>
                </hite-form-item>
              </hite-col>
              <hite-col :span="24" style="width: 100%">
                <hite-form-item label="排除类型" prop="excludeMetaClasses" key="excludeMetaClasses">
                  <meta-resource style v-model="plan.excludeMetaClasses" :multiple="true" :disabled="excludeMetaClassesDisabled"></meta-resource>
                </hite-form-item>
              </hite-col>
            </main>
          </hite-collapse-item>
        </hite-form>
      </hite-collapse>
    </div>
    <div slot="footer" class="dialog-footer">
      <hite-button type="default" @click="close()">取消</hite-button>
      <hite-button @click="start">开始发现</hite-button>
    </div>
  </hite-dialog>
</template>
<script src="./dialog.js">
</script>
