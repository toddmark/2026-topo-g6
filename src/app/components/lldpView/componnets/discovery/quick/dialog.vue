<template>
  <hite-dialog :title="'自动发现'" :visible="visible" width="1000px" :showClose="false">
    <template v-if="viewSwitch === 'quick'">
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
                    <hite-form-item label="发现模式">
                      <hite-radio-group v-model="params.mode" :enum="'discovery_mode'" />
                    </hite-form-item>
                    <hite-form-item label="入库方式">
                      <hite-radio-group v-model="params.importMode" :enum="'discovery_import_mode'" disabled/>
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
                    <hite-radio-group v-model="params.method" :enum="'discovery_method'" disabled @change="onMethodChange"/>
                  </hite-form-item>
                </hite-col>
                <hite-col :span="12">
                  <hite-form-item v-if="params.method == 'recursion'" label="发现深度" prop="depthLimit" key="depthLimit">
                    <el-input-number v-model="params.depthLimit" :min="2" :max="5" controls-position="right"  :disabled="disabled"/>
                  </hite-form-item>
                </hite-col>
                <hite-col :span="24">
                  <hite-form-item label="生效IP网段" prop="ipRanges">
                    <hite-ip-range v-model="params.ipRanges" :multiple="true" disabled :disabledHideClose="false"></hite-ip-range>
                  </hite-form-item>
                </hite-col>
                <hite-col :span="12" v-if="topoName !== 'subnet' && topoName !== 'default_topology'">
                  <hite-form-item label="拓扑图">
                    <el-input
                      placeholder="请选择"
                      readonly
                      :value="topoLabel"
                    >
                    </el-input>
                  </hite-form-item>
                </hite-col>
              </main>
            </hite-collapse-item>
          </hite-form>
        </hite-collapse>
      </div>
    </template>
    <discovery-record-detail v-else 
      :discoveryDetailId="discoveryDetailId" 
      @recordStatus="recordStatusChange" 
      :topoLabel="topoLabel"
      :topoName="topoName"
      ref="discoveryRecordDetail">
    </discovery-record-detail>
    <div slot="footer" class="dialog-footer">
      <hite-button type="default" v-if="viewSwitch === 'quick' || (viewSwitch === 'record' && (recordStatus === 'interrupted' || recordStatus === 'succeed'))" @click="close()">关闭</hite-button>
      <hite-button @click="start" v-if="viewSwitch === 'quick'">开始发现</hite-button>
      <hite-button @click="stop" v-if="viewSwitch === 'record' && recordStatus == 'processing'">终止发现</hite-button>
    </div>
  </hite-dialog>
</template>
<script src="./dialog.js">
</script>
