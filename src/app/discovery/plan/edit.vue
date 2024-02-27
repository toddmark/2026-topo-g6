<template>
  <div class="container">
    <div class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button @click="goBack">返回</hite-button>
        <hite-button @click="save" permission="resource:discoveryPlan:edit" :disabled="!unsave">保存</hite-button>
        <hite-button permission="resource:discoveryPlan:add" @click="goAdd">新增</hite-button>
        <hite-button permission="resource:discoveryPlan:start" @click="start">开始发现</hite-button>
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
                  </hite-form-item>
                </hite-col>
                <hite-col :span="24" style="display: flex;">
                  <hite-form-item label="发现类型">
                    <hite-radio-group v-model="meta"
                      :options="[{ value: 'all', label: '所有' }, { value: 'custom', label: '自定义' }]">
                    </hite-radio-group>
                  </hite-form-item>
                  <hite-form-item label="" label-width="0px" v-if="meta == 'custom'" prop="metaClasses"
                    style="width: calc(100% - 312px)">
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
    <hite-dialog :title="'自动发现'" :visible="sampling.visible" width="1000px" height="80%" @close="closeSampling">
      <div style="padding:2px 12px 2px 12px;" v-if="sampling.visible">
        <hite-form ref="discoverForm" :model="params" label-width="120px" :rules="rules">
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
  </div>
</template>

<script src="./edit.js">
</script>
