<template>
  <div class="container widgetDialog-container">
    <section class="main-collapse-wrapper">
      <section class="main-content">
        <hite-form :model="form" :rules="rules" label-position="right" label-width="100px" ref="form" class="content-form">
          <hite-collapse>
            <hite-collapse-item title="基本信息" name="1">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="面板名称" prop="label">
                      <hite-input v-model="form.label"></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="刷新频率" prop="frequency">
                      <hite-select v-model="form.frequency" enum="widget_frequency"></hite-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="显示标题">
                      <hite-checkbox :value="form.showLabel === '1'" @change="v => form.showLabel = v? '1': '0'"></hite-checkbox>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main> 
            </hite-collapse-item>
            <hite-collapse-item title="配置信息" name="2">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="资源类型" prop="resourceClass">
                      <resource-meta
                        v-model="form.resourceClass"
                        :root="root"
                        @change="resourceClassChange"
                      ></resource-meta>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12" v-if="form.resourceClass != null && form.resourceClass != ''">
                    <hite-form-item label="资源" prop="resourceIds">
                      <resource-picker v-model="resourceIdArr" :meta="form.resourceClass" @change="resourceChange" :show-para="false" :multiple="true"></resource-picker>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row v-if="form.resourceClass != null && form.resourceClass != ''">
                  <hite-col :span="12">
                    <hite-form-item label="指标" prop="indicator">
                      <indicator-select v-model="form.indicator" :meta="form.resourceClass" @load="loadIndicator" type="struct"></indicator-select>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="TOPN" prop="topN">
                      <hite-select v-model="form.topN" :options="[5, 10, 15, 20, 30]"></hite-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row v-if="form.resourceClass != null && form.resourceClass != ''">
                  <hite-col :span="24">
                    <hite-form-item label="性能指标项" prop="indicatorItem">
                      <!-- <hite-input :value="form.indicatorItemLabel" placeholder="请选择" readonly>
                        <div class="append-icon" slot="append" @click="openIndicatorItemDialog">
                          <i class="iconfont" style="font-size: 16px; color: #39ADFF;">&#xe693;</i>
                        </div>
                      </hite-input> -->
                      <hite-static-table
                          ref="indicatorItemTable"
                          :value="form.metricsItemsPage"
                          :config="indicatorItemTableConfig"
                          @onManualSelectChange="indicatorItemSelectChange"
                          @rank-change="rankChange"
                        >
                      </hite-static-table>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="默认排序" prop="orderItem">
                      <hite-select v-model="form.orderItem" :options="orderItemOptions"></hite-select>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="排序方式" prop="orderType">
                      <hite-radio-group v-model="form.orderType" :options="orderTypeOptions">
                      </hite-radio-group>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row v-if="orderItemUnit">
                  <hite-col :span="12">
                    <hite-form-item label="展示效果">
                      <el-radio-group v-model="form.showType">
                        <el-radio label="progress">进度条</el-radio>
                        <el-radio label="number">数值</el-radio>
                      </el-radio-group>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main> 
            </hite-collapse-item>
          </hite-collapse>
        </hite-form>
      </section>
    </section>
  </div>
</template>

<script src="./setting.js"></script>

<style lang="scss" scoped>
  .show-type-icon {
    height: 32px;
    line-height: 32px;
  }
</style>