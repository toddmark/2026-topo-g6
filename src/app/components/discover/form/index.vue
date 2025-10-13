<template>
  <hite-form
    ref="form"
    :model="plan"
    label-width="150px"
    :rules="rules"
    :disabled="disabled"
  >
    <hite-collapse>
      <hite-collapse-item v-show="isShowBaseInfo" title="基本信息" name="1">
        <main class="content">
          <hite-row>
            <hite-col :span="12">
              <!-- 子组件表单 -->
              <slot name="formItem"></slot>
              <!-- end 子组件表单 -->
              <hite-form-item
                v-if="!hideMap.label"
                label="发现名称"
                prop="label"
                key="label"
              >
                <hite-input
                  v-model="plan.label"
                  maxlength="50"
                  placeholder="请输入"
                  :disabled="disableMap.label || disabled"
                />
              </hite-form-item>
              <hite-form-item
                v-show="!hideMap.samplingAppId"
                label="采集器"
                prop="samplingAppId"
                key="samplingAppId"
              >
                <sampling-select
                  v-model="plan.samplingAppId"
                  :disabled="disableMap.samplingAppId || disabled"
                  @init-query="initQuerySampling"
                />
              </hite-form-item>
              <hite-form-item
                v-if="!hideMap.importMode"
                label="入库方式"
                prop="importMode"
                key="importMode"
              >
                <hite-radio-group
                  v-model="plan.importMode"
                  :enum="'discovery_import_mode'"
                  :disabled="disableMap.importMode || disabled"
                />
              </hite-form-item>
            </hite-col>
            <hite-col :span="12">
              <div style="width: 300px; height: 70px">
                <hite-lottie :options="radar" />
              </div>
            </hite-col>
          </hite-row>
        </main>
      </hite-collapse-item>

      <hite-collapse-item v-if="isShowDiscoveryRange" title="发现范围" name="2">
        <main class="content">
          <hite-col v-if="!hideMap.method" :span="12">
            <hite-form-item label="发现方式" prop="method" key="method">
              <hite-radio-group
                v-model="plan.method"
                :enum="'discovery_method'"
                :disabled="disableMap.method || disabled"
                :ignore="methodProps.ignore"
                @change="handleMethodChange"
              />
            </hite-form-item>
          </hite-col>
          <hite-col v-if="!hideMap.depthLimit" :span="12">
            <hite-form-item
              v-if="plan.method == 'recursion'"
              label="发现深度"
              prop="depthLimit"
              key="depthLimit"
            >
              <el-input-number
                v-model="plan.depthLimit"
                :min="2"
                :max="5"
                controls-position="right"
                :disabled="disableMap.depthLimit || disabled"
              />
            </hite-form-item>
          </hite-col>
          <hite-col
            v-if="!hideMap.ipRanges || !hideMap.excludeIpRanges"
            :span="24"
            :gutter="20"
          >
            <hite-form-item
              v-if="!hideMap.ipRanges"
              label="生效IP网段"
              prop="ipRanges"
              key="ipRanges"
              :class="{ 'form-item-required': ifMethodDirect && !disabled }"
            >
              <hite-ip-range
                v-model="plan.ipRanges"
                :multiple="true"
                :disabled="disableMap.ipRanges || disabled"
              ></hite-ip-range>
            </hite-form-item>
            <hite-form-item
              v-if="!hideMap.excludeIpRanges"
              label="排除IP网段"
              prop="excludeIpRanges"
              key="excludeIpRanges"
            >
              <hite-ip-range
                v-model="plan.excludeIpRanges"
                :multiple="true"
                :disabled="disableMap.excludeIpRanges || disabled"
              ></hite-ip-range>
            </hite-form-item>
          </hite-col>
          <hite-col :span="24" style="display: flex" v-if="!hideMap.meta">
            <hite-form-item label="资源类型" prop="meta" key="meta">
              <hite-radio-group
                v-model="meta"
                :options="[
                  { value: 'all', label: '所有' },
                  { value: 'custom', label: '自定义' },
                ]"
                :disabled="disableMap.meta || disabled"
                @change="handleMetaChange"
              >
              </hite-radio-group>
            </hite-form-item>
            <hite-form-item
              v-if="ifMetaCustom"
              label=""
              label-width="0px"
              prop="metaClasses"
              key="metaClasses"
              style="width: calc(100% - 312px)"
            >
              <meta-resource
                v-model="plan.metaClasses"
                :multiple="true"
                ignore="Link"
                :disabled="disableMap.metaClasses || disabled"
              ></meta-resource>
            </hite-form-item>
          </hite-col>
          <hite-col :span="24" :gutter="20" v-if="!hideMap.excludeMetaClasses">
            <hite-form-item
              label="排除类型"
              prop="excludeMetaClasses"
              key="excludeMetaClasses"
            >
              <meta-resource
                v-model="plan.excludeMetaClasses"
                :multiple="true"
                ignore="Link"
                :disabled="disableMap.excludeMetaClasses || disabled"
              ></meta-resource>
            </hite-form-item>
          </hite-col>
          <hite-col
            v-if="
              plan.importMode === 'auto' &&
              plan.method === 'direct' &&
              !hideMap.topologyList &&
              (mode !== 'component' ||
                (mode === 'component' &&
                  topoName !== 'subnet' &&
                  topoName !== 'default_topology'))
            "
            :span="12"
          >
            <hite-form-item
              label="拓扑图"
              prop="topologyList"
              key="topologyList"
            >
              <topo-select
                v-model="plan.topologyList"
                :readonly="disabled"
              ></topo-select>
            </hite-form-item>
          </hite-col>
          <hite-col :span="24">
            <hite-col :span="8" :gutter="20" v-if="!hideMap.discoverLink">
              <hite-form-item
                label="链路识别"
                prop="discoverLink"
                key="discoverLink"
              >
                <hite-checkbox
                  class="link-switch"
                  v-model="plan.discoverLink"
                  :trueLabel="1"
                  :falseLabel="0"
                  :disabled="disableMap.discoverLink || disabled"
                  @change="handleDiscoverLinkChange"
                />
              </hite-form-item>
            </hite-col>
            <hite-col :span="8" :gutter="20" v-if="!hideMap.terminalLink">
              <hite-form-item
                label="终端链路"
                prop="terminalLink"
                key="terminalLink"
              >
                <hite-checkbox
                  class="link-switch"
                  v-model="plan.terminalLink"
                  :trueLabel="1"
                  :falseLabel="0"
                  :disabled="terminalLinkDisabled"
                />
              </hite-form-item>
            </hite-col>
            <hite-col :span="8" :gutter="20" v-if="!hideMap.profinetScan">
              <hite-form-item
                label="profinet扫描"
                prop="profinetScan"
                key="profinetScan"
              >
                <hite-checkbox
                  class="link-switch"
                  v-model="plan.profinetScan"
                  :trueLabel="1"
                  :falseLabel="0"
                  :disabled="disableMap.profinetScan || disabled"
                />
              </hite-form-item>
            </hite-col>
          </hite-col>
        </main>
      </hite-collapse-item>

      <hite-collapse-item v-if="isShowCredential" title="访问凭据" name="3">
        <main class="content">
          <hite-row>
            <hite-col :span="24">
              <hite-form-item
                label=""
                prop="credentialList"
                key="credentialList"
                labelWidth="78px"
              >
                <credential-table
                  v-model="plan.credentialList"
                  :disabled="disableMap.credentialList || disabled"
                  :ifShowSelection="!disabled && !disableMap.credentialList"
                />
              </hite-form-item>
            </hite-col>
          </hite-row>
        </main>
      </hite-collapse-item>
    </hite-collapse>
  </hite-form>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
::v-deep {
  .hite-collapse .el-collapse-item__content .content {
    padding-top: 15px;
    overflow: hidden;
  }

  .el-form-item.form-item-required > .el-form-item__label:before {
    content: "*";
    color: #F56C6C;
    margin-right: 4px;
  }
}

.link-switch {
  line-height: 32px;
}
</style>
