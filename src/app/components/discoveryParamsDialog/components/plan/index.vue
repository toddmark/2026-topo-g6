<template>
  <hite-collapse>
    <hite-form ref="form" label-width="120px">
      <hite-collapse-item title="基本信息" name="1">
        <main class="content" style="padding: 12px 1px 1px 1px">
          <hite-row>
            <hite-col :span="12">
              <hite-form-item label="发现名称">
                <hite-input v-model="params.label" disabled />
              </hite-form-item>
              <hite-form-item label="发现模式">
                <hite-radio-group
                  v-model="params.mode"
                  :enum="'discovery_mode'"
                  disabled
                />
              </hite-form-item>
              <hite-form-item label="入库方式">
                <hite-radio-group
                  v-model="params.importMode"
                  :enum="'discovery_import_mode'"
                  disabled
                />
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
        <main class="content" style="padding: 12px 1px 1px 1px">
          <hite-col :span="12">
            <hite-form-item label="发现方式">
              <hite-radio-group
                v-model="params.method"
                :enum="'discovery_method'"
                disabled
              />
            </hite-form-item>
          </hite-col>
          <hite-col :span="12">
            <hite-form-item
              v-if="params.method == 'recursion'"
              label="发现深度"
            >
              <el-input-number
                v-model="params.depthLimit"
                :min="2"
                :max="5"
                controls-position="right"
                disabled
              />
            </hite-form-item>
          </hite-col>
          <hite-col :span="24">
            <hite-form-item label="生效IP网段" prop="ipRanges">
              <hite-ip-range
                v-model="params.ipRanges"
                :multiple="true"
                disabled
              ></hite-ip-range>
            </hite-form-item>
          </hite-col>
          <hite-col :span="24">
            <hite-form-item label="排除IP网段" prop="excludeIpRanges">
              <hite-ip-range
                v-model="params.excludeIpRanges"
                :multiple="true"
                disabled
              ></hite-ip-range>
            </hite-form-item>
          </hite-col>
          <hite-col :span="24" style="display: flex">
            <hite-form-item label="发现类型">
              <hite-radio-group
                v-model="meta"
                :options="[
                  { value: 'all', label: '所有' },
                  { value: 'custom', label: '自定义' },
                ]"
                disabled
              >
              </hite-radio-group>
            </hite-form-item>
            <hite-form-item
              label=""
              label-width="0px"
              v-if="meta == 'custom'"
              style="width: calc(100% - 282px)"
            >
              <meta-resource
                v-model="params.metaClasses"
                :multiple="true"
                disabled
              ></meta-resource>
            </hite-form-item>
          </hite-col>
          <!-- <hite-col :span="22" :gutter="20">
            <hite-form-item label="资源类型">
              <meta-resource v-model="params.metaClasses" :multiple="true" disabled></meta-resource>
            </hite-form-item>
          </hite-col> -->
          <hite-col :span="24">
            <hite-form-item label="排除类型">
              <meta-resource
                v-model="params.excludeMetaClasses"
                :multiple="true"
                disabled
              ></meta-resource>
            </hite-form-item>
          </hite-col>
          <hite-col :span="12" v-if="params.importMode === 'auto' && params.method === 'direct' && showTopoSelect">
            <hite-form-item label="拓扑图">
              <el-input
                placeholder="请选择"
                readonly
                :value="topologyListLabel? topologyListLabel.map(topo => topo.label).join(','): ''"
              >
              </el-input>
            </hite-form-item>
          </hite-col>
        </main>
      </hite-collapse-item>
    </hite-form>
  </hite-collapse>
</template>

<script src="./index.js"></script>
