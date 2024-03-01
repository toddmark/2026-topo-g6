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
                    <hite-form-item label="资源名称" prop="resourceIds">
                      <resource-picker v-model="resourceIdArr" :meta="form.resourceClass" @change="resourceChange" :show-para="false" :multiple="true"></resource-picker>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row v-if="form.resourceClass != null && form.resourceClass != ''">
                  <hite-col :span="12">
                    <hite-form-item label="指标" prop="indicator">
                      <indicator-select v-model="form.indicator" :meta="form.resourceClass" :filter-items="filterItems" @load="loadIndicator" type="struct"></indicator-select>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="TOPN" prop="topN">
                      <hite-select v-model="form.topN" :options="[5, 10, 15, 20, 30]"></hite-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row v-if="form.resourceClass != null && form.resourceClass != '' && form.showType == '1'">
                  <hite-col :span="24">
                    <hite-form-item label="性能指标项" prop="indicatorItemArr">
                      <hite-static-table
                          ref="indicatorItemTable"
                          :value="form.metricsItemsPage"
                          :config="indicatorItemTableConfig"
                          @onManualSelectChange="indicatorItemSelectChange"
                          @onManualSelectAllChange="indicatorItemSelectChange"
                          @rank-change="rankChange"
                        >
                      </hite-static-table>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12" v-if="form.indicatorItemArr != null && form.indicatorItemArr.length > 0 && form.showType == '1'">
                    <hite-form-item label="默认排序" prop="orderItem">
                      <hite-select v-model="form.orderItem" :options="orderItemOptions"></hite-select>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12" v-if="(form.showType == '2' || form.showType == '3') && form.indicator">
                    <hite-form-item label="性能指标项" prop="indicatorItem">
                      <hite-select v-model="form.indicatorItem" :options="indicatorItemOptions" @change="indicatorItemChange"></hite-select>
                    </hite-form-item>
                  </hite-col>
                  <!-- <hite-col :span="12" v-if="(form.showType == '2' || form.showType == '3') && form.indicatorItem">
                    <hite-form-item label="别名" prop="alias">
                      <hite-input v-model="form.alias"></hite-input>
                    </hite-form-item>
                  </hite-col> -->
                  <hite-col :span="12" v-if="(form.showType == '1' && form.indicatorItemArr != null && form.indicatorItemArr.length > 0) || ((form.showType == '2' || form.showType == '3') && form.indicatorItem)">
                    <hite-form-item label="排序方式" prop="orderType">
                      <hite-radio-group v-model="form.orderType" :options="orderTypeOptions">
                      </hite-radio-group>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="展示类型" prop="showType">
                      <el-radio-group v-model="form.showType" @input="showTypeChange">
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
                      </el-radio-group>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12" v-if="form.showType == '2' || form.showType == '3'">
                    <hite-form-item label="图形属性">
                      <hite-checkbox-group v-model="form.graphProps">
                        <hite-checkbox label="showUnit">单位</hite-checkbox>
                        <hite-checkbox label="showTag">标签</hite-checkbox>
                      </hite-checkbox-group>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12" v-if="form.showType == '1' && orderItemUnit">
                    <hite-form-item label="展示效果">
                      <el-radio-group v-model="form.showTableType">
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
