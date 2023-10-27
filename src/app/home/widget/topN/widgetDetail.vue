<template>
  <div class="container widgetDetail-container">
    <section class="main-collapse-wrapper" v-if="step === 1">
      <section class="main-content">
        <hite-form :model="form" :rules="rules" label-position="right" label-width="100px" ref="form" class="content-form">
          <hite-collapse>
            <hite-collapse-item title="基本配置" name="1">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="面板名称" prop="label">
                      <hite-input v-model="form.label" readonly></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="显示标题">
                      <!-- <hite-checkbox v-model="form.showLabel"></hite-checkbox> -->
                      <hite-checkbox :value="form.showLabel === '1'" @change="v => form.showLabel = v? '1': '0'"></hite-checkbox>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="刷新频率" prop="frequency">
                      <hite-select v-model="form.frequency" enum="monitor_sampling_interval" :ignore="[0]"></hite-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main> 
            </hite-collapse-item>
            <hite-collapse-item title="面板配置" name="2">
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
                  <hite-col :span="12">
                    <hite-form-item label="资源" prop="resourceIds">
                      <resource-select v-model="resourceIdArr" :meta="form.resourceClass" v-if="form.resourceClass != null && form.resourceClass != ''" :multiple="true" @change="resourceIdArrChange"></resource-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="性能指标项" prop="indicatorItem">
                      <hite-input :value="form.indicatorItemLabel" placeholder="请选择" readonly>
                        <div class="append-icon" slot="append" @click="openIndicatorItemDialog">
                          <svg-icon
                            icon-class="select"
                            style="width: 16px; height: 16px;"
                            class-name="icon-search"
                          />
                        </div>
                      </hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="TOPN" prop="topN">
                      <hite-select v-model="form.topN" :options="[5, 10, 15, 20, 30]"></hite-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="展示类型" prop="showType">
                      <el-radio-group v-model="form.showType">
                        <el-radio label="1">
                          <div class="show-type-icon">
                            <svg-icon icon-class="wd-table" style="width: 20px; height: 20px; vertical-align: text-top;" />
                          </div>
                        </el-radio>
                        <el-radio label="2">
                          <div class="show-type-icon">
                            <svg-icon icon-class="wd-bar" style="width: 20px; height: 20px; vertical-align: text-top;" />
                          </div>
                        </el-radio>
                        <el-radio label="3">
                          <div class="show-type-icon">
                            <svg-icon icon-class="wd-horizon_bar" style="width: 20px; height: 20px; vertical-align: text-top;" />
                          </div>
                        </el-radio>
                        <el-radio label="4">
                          <div class="show-type-icon">
                            <svg-icon icon-class="wd-pie" style="width: 20px; height: 20px; vertical-align: text-top;" />
                          </div>
                        </el-radio>
                        <el-radio label="5">
                          <div class="show-type-icon">
                            <svg-icon icon-class="wd-line" style="width: 20px; height: 20px; vertical-align: text-top;" />
                          </div>
                        </el-radio>
                      </el-radio-group>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="排列顺序" prop="orderType">
                      <hite-radio-group v-model="form.orderType" :options="orderTypeOptions">
                      </hite-radio-group>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row v-if="form.showType === '2' || form.showType === '3' || form.showType === '4' || form.showType === '5'">
                  <hite-col :span="12">
                    <hite-form-item label="图形属性">
                      <hite-checkbox-group v-model="form.graphProps">
                        <hite-checkbox label="showUnit">单位</hite-checkbox>
                        <hite-checkbox label="showLegend" v-if="form.showType != '2' && form.showType != '3' && form.showType != '5'">图例</hite-checkbox>
                        <hite-checkbox label="showTag">标签</hite-checkbox>
                      </hite-checkbox-group>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main> 
            </hite-collapse-item>
          </hite-collapse>
        </hite-form>
      </section>
    </section>
    <hite-dialog 
      title="性能指标项"
      :visible.sync="newMetricsVisible" 
      width="560px"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      @close="newMetricsVisible = false"
      destroy-on-close
      append-to-body>
      <div class="dialog-wrapper">
        <hite-form :model="newMetricsForm" :rules="newMetricsRules" label-position="left" label-width="80px" ref="newMetricsForm" class="dialog-form">
          <hite-row>
            <hite-form-item label="指标" prop="indicator">  
              <hite-select v-model="newMetricsForm.indicator" :options="indicatorOptions" @change="indicatorChange"></hite-select>
            </hite-form-item>
          </hite-row>
          <hite-row>
            <hite-form-item label="指标项" prop="indicatorItem">
              <hite-select v-model="newMetricsForm.indicatorItem" :options="metricsItemsColumns"  @change="indicatorItemChange"></hite-select>
            </hite-form-item>
          </hite-row>
        </hite-form>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="newMetricsVisible = false">取消</hite-button>
        <hite-button type="primary" @click="confirmNewMetrics">确定</hite-button>
      </div>
    </hite-dialog>
    <template v-if="step === 2">
      <table-chart v-if="form.showType === '1'" :settingData="form"/>
      <bar-chart v-else-if="form.showType === '2'" :settingData="form"/>
      <horizon_bar-chart v-else-if="form.showType === '3'" :settingData="form"/>
      <pie-chart v-else-if="form.showType === '4'" :settingData="form"/>
      <line-chart v-else-if="form.showType === '5'" :settingData="form"/>
    </template>
  </div>
</template>

<script src="./widgetDetail.js">

</script>

<style lang="scss" scoped>
  .widgetDetail-container {
    .show-type-icon {
      height: 32px;
      line-height: 32px;
    }
  }
</style>