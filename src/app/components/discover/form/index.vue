<template>
  <hite-form
    ref="form"
    :model="plan"
    label-width="150px"
    :rules="rules"
    :disabled="disabled"
  >
    <hite-collapse>
      <hite-collapse-item title="基本信息" name="1">
        <main class="content">
          <hite-row>
            <hite-col :span="12">
              <hite-form-item label="发现名称" prop="label">
                <hite-input
                  v-model="plan.label"
                  maxlength="50"
                  placeholder="请输入"
                />
              </hite-form-item>
              <hite-form-item label="入库方式">
                <hite-radio-group
                  v-model="plan.importMode"
                  :enum="'discovery_import_mode'"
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

      <hite-collapse-item title="发现范围" name="2">
        <main class="content">
          <hite-col :span="12">
            <hite-form-item label="发现方式">
              <hite-radio-group
                v-model="plan.method"
                :enum="'discovery_method'"
                @change="handleMethodChange"
              />
            </hite-form-item>
          </hite-col>
          <hite-col :span="12">
            <hite-form-item v-if="plan.method == 'recursion'" label="发现深度">
              <el-input-number
                v-model="plan.depthLimit"
                :min="2"
                :max="5"
                controls-position="right"
              />
            </hite-form-item>
          </hite-col>
          <hite-col :span="24" :gutter="20">
            <hite-form-item
              label="生效IP网段"
              prop="ipRanges"
              key="ipRanges"
              :required="ifMethodDirect && !disabled"
            >
              <hite-ip-range
                v-model="plan.ipRanges"
                :multiple="true"
                :disabled="disabled"
              ></hite-ip-range>
            </hite-form-item>
            <hite-form-item label="排除IP网段">
              <hite-ip-range
                v-model="plan.excludeIpRanges"
                :multiple="true"
                :disabled="disabled"
              ></hite-ip-range>
            </hite-form-item>
          </hite-col>
          <hite-col :span="24" style="display: flex">
            <hite-form-item label="资源类型">
              <hite-radio-group
                v-model="meta"
                :options="[
                  { value: 'all', label: '所有' },
                  { value: 'custom', label: '自定义' },
                ]"
                @change="handleMetaChange"
              >
              </hite-radio-group>
            </hite-form-item>
            <hite-form-item
              v-if="ifMetaCustom"
              label=""
              label-width="0px"
              prop="metaClasses"
              style="width: calc(100% - 312px)"
            >
              <meta-resource
                v-model="plan.metaClasses"
                :multiple="true"
                ignore="Link"
              ></meta-resource>
            </hite-form-item>
          </hite-col>
          <hite-col :span="24" :gutter="20">
            <hite-form-item label="排除类型">
              <meta-resource
                v-model="plan.excludeMetaClasses"
                :multiple="true"
                ignore="Link"
              ></meta-resource>
            </hite-form-item>
          </hite-col>
          <hite-col
            v-if="plan.importMode === 'auto' && plan.method === 'direct'"
            :span="12"
          >
            <hite-form-item label="拓扑图">
              <topo-select
                v-model="plan.topologyList"
                :readonly="disabled"
              ></topo-select>
            </hite-form-item>
          </hite-col>
          <hite-col :span="24" :gutter="20">
            <hite-form-item label="链路识别">
              <hite-checkbox
                class="link-switch"
                v-model="plan.discoverLink"
                :trueLabel="1"
                :falseLabel="0"
              />
            </hite-form-item>
          </hite-col>
        </main>
      </hite-collapse-item>

      <hite-collapse-item title="访问凭据" name="3">
        <main class="content">
          <hite-row>
            <hite-col :span="24">
              <hite-form-item label="" prop="params" labelWidth="78px">
                <credential-table
                  v-model="plan.credentialList"
                  :disabled="disabled"
                  :ifShowSelection="!disabled"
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
}

.link-switch {
  line-height: 32px;
}
</style>
