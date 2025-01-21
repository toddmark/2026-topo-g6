<template>
  <div class="container">
    <div class="main-wrapper">
      <div class="main-content">
        <hite-main-table ref="table" v-model="tableConfig" :page="page" @load="loadPage">
          <template #headers>
            <hite-button @click="goAdd" permission="resource:discoveryPlan:add">新增</hite-button>
            <hite-button @click="batchDel" permission="resource:discoveryPlan:del">删除</hite-button>
            <hite-button @click="discoveryNewDevice" permission="resource:discoveryPlan:add">新设备发现</hite-button>
          </template>
        </hite-main-table>
      </div>
    </div>
    <hite-dialog :title="'自动发现'" :visible="sampling.visible" width="1000px" height="80%" @close="closeSampling">
      <div style="padding:2px 12px 2px 12px;" v-if="sampling.visible">
        <hite-form ref="form" label-width="120px">
          <main class="content" style="padding:12px 1px 1px 1px;">
            <hite-row>
              <hite-col :span="12">
                <hite-form-item label="采集器">
                  <sampling-select v-model="sampling.samplingAppId" @atom="startPlan"></sampling-select>
                </hite-form-item>
              </hite-col>
            </hite-row>
          </main>
        </hite-form>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeSampling">取消</hite-button>
        <hite-button @click="startPlan">开始发现</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog title="新设备发现设置" :visible.sync="newDeviceSetting.visible" width="700px" @close="dialogNewDeviceSettingClose">
      <hite-form :model="newDeviceSetting.form" :rules="newDeviceSetting.rules" label-position="right" label-width="100px" ref="newDeviceSettingForm" v-loading="newDeviceSetting.loading"
        class="dialog-form">
        <hite-row>
          <hite-col :span="12">
            <hite-form-item label="新设备发现" prop="newDeviceEnable">
              <hite-switch v-model="newDeviceSetting.form.newDeviceEnable"
                active-text="启用"
                inactive-text="停用">
              </hite-switch>
            </hite-form-item>
          </hite-col>
          <hite-col :span="12">
            <hite-form-item label="入库方式" prop="newDeviceImportMode">
              <hite-radio-group v-model="newDeviceSetting.form.newDeviceImportMode" :options="importModeOptions" />
            </hite-form-item>
          </hite-col>
        </hite-row>
        <hite-row>
          <hite-col :span="12">
            <hite-form-item label="摄像头嗅探" prop="cameraSnifferEnable">
              <hite-switch v-model="newDeviceSetting.form.cameraSnifferEnable"
                active-text="启用"
                inactive-text="停用">
              </hite-switch>
            </hite-form-item>
          </hite-col>
          <hite-col :span="12">
            <hite-form-item label="入库方式" prop="cameraSnifferImportMode">
              <hite-radio-group v-model="newDeviceSetting.form.cameraSnifferImportMode" :options="importModeOptions" />
            </hite-form-item>
          </hite-col>
        </hite-row>

        <hite-row>
          <hite-col :span="24">
            <hite-form-item label="嗅探范围" prop="snifferRange">
              <hite-ip-range v-model="newDeviceSetting.form.snifferRange" :multiple="true"></hite-ip-range>
            </hite-form-item>
          </hite-col>
        </hite-row>
      </hite-form>
      <div slot="footer" class="dialog-footer" v-loading="newDeviceSetting.loading" element-loading-text=" " element-loading-spinner=" ">
        <hite-button type="default" @click="dialogNewDeviceSettingClose()">取消</hite-button>
        <hite-button @click="confirmNewDeviceSetting">保存</hite-button>
      </div>
    </hite-dialog>
    <result-dialog
      v-if="resultCfg.visible"
      key="resultDialog"
      :visible="resultCfg.visible"
      :id="resultCfg.id"
      @close="closeResultDialog"
    ></result-dialog>
  </div>
</template>

<script src="./index.js">
</script>
