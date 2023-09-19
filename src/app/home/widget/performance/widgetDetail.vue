<template>
  <div class="container widgetDetail-container">
    <section class="main-collapse-wrapper" v-if="step === 1">
      <section class="main-content">
        <hite-form :model="form" :rules="rules" label-position="right" label-width="88px" ref="form" class="content-form">
          <hite-collapse v-model="activeNames">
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
                    <hite-form-item label="选择资源" prop="resourceId">
                      <resource-select v-model="form.resourceId" :meta="form.resourceClass" v-if="form.resourceClass != null && form.resourceClass != ''"></resource-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="24">
                    <hite-form-item label="时间范围" prop="timeRange">
                      <el-radio-group v-model="form.timeRange" @input="timeRangeChange">
                        <el-radio label="1">近24小时</el-radio>
                        <el-radio label="3">近3天</el-radio>
                        <el-radio label="7">近7天</el-radio>
                        <el-radio label="30">近30天</el-radio>
                        <el-radio label="few">
                          <span>近</span>
                          <input :value="form.fewHours" @keyup="e => focusValid(e)" class="native-input"  @blur="fewHoursBlur"/>
                          <span>小时</span>
                        </el-radio>
                        <el-radio label="custom">
                          <span @click="customClick">自定义</span>
                        </el-radio>
                      </el-radio-group>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="24">
                    <hite-form-item label="指标" prop="indicatorPageSelected">
                      <div>
                        <div class="a-wrapper" v-if="form.resourceClass != null && form.resourceClass != ''">
                          <a @click="popMetricsDialog" style="margin-left: 12px; color: #39adff">
                            <svg-icon
                              icon-class="select-blue"
                              style="width: 16px; height: 16px"
                              class-name="select-blue"
                            />
                            <span style="margin-left: 4px">选择</span>
                          </a>
                        </div>
                        <hite-static-table
                          ref="tableIndicatorSelected"
                          :value="form.indicatorPageSelected"
                          :config="indicatorSelectedConfig"
                        >
                        </hite-static-table>
                      </div>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main> 
            </hite-collapse-item>
          </hite-collapse>
        </hite-form>
      </section>
    </section>
    <template v-if="step === 2">
      <line-chart :settingData="form"/>
    </template>
    <hite-dialog
      title="选择时间范围"
      :visible.sync="timeSelectVisible"
      width="850px"
      :show-close="false"
      :close-on-click-modal="false"
      @close="timeRangeClose"
      :close-on-press-escape="false"
      destroy-on-close
      append-to-body
    >
      <hite-form
        :model="timeRangeForm"
        :rules="timeRangeRules"
        label-position="right"
        label-width="120px"
        ref="timeRangeForm"
        class="dialog-form"
      >
        <hite-form-item label="时间范围" prop="dateTimeRange">
          <el-date-picker
            v-model="timeRangeForm.dateTimeRange"
            type="datetimerange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            :picker-options="pickerOptions">
          </el-date-picker>
        </hite-form-item>
      </hite-form>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="timeSelectVisible=false">取消</hite-button>
        <hite-button type="primary" @click="confirmTimeRange">保存</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog 
      title="指标"
      :visible.sync="newMetricsVisible" 
      width="560px"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      @close="newMetricsVisible = false"
      destroy-on-close
      append-to-body>
      <div class="dialog-wrapper">
        <hite-form :model="newMetricsForm" :rules="newMetricsForm.indicatorType === 'struct'? newMetricsRules: newMetricsCollectionRules" label-position="left" label-width="80px" ref="newMetricsForm" class="dialog-form">
          <hite-row>
            <hite-form-item label="指标" prop="indicator">  
              <hite-input :value="newMetricsForm.indicatorLabel" placeholder="请选择">
                <div class="append-icon" slot="append" @click="openDialogIndicator">
                  <svg-icon
                    icon-class="select"
                    style="width: 16px; height: 16px"
                    class-name="icon-search"
                  />
                </div>
              </hite-input>
            </hite-form-item>
          </hite-row>
          <hite-row>
            <hite-form-item label="指标项" prop="itemName">
              <hite-select v-model="newMetricsForm.itemName" :options="metricsItemsColumns" @change="metricsItemChange"></hite-select>
            </hite-form-item>
          </hite-row>
          <hite-row v-if="newMetricsForm.indicatorType === 'collection'">
            <hite-form-item label="键值" prop="keyValue">
              <hite-input v-model="newMetricsForm.keyValue"></hite-input>
            </hite-form-item>
          </hite-row>
          <hite-row>
            <hite-form-item label="别名" prop="indicator">
              <hite-input v-model="newMetricsForm.alias"></hite-input>
            </hite-form-item>
          </hite-row>
        </hite-form>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="newMetricsVisible = false">取消</hite-button>
        <hite-button type="primary" @click="confirmNewMetrics">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog 
      title="选择指标" 
      :visible.sync="dialogIndicatorVisible" 
      width="1275px" 
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      @close="dialogIndicatorVisible = false"
      destroy-on-close
      append-to-body>
      <div class="dialog-wrapper">
        <div class="dialog-table">
          <hite-main-table ref="indicatorTable" v-if="dialogIndicatorVisible" v-model="indicatorTableConfig" :page="indicatorPage" @load="getIndicatorList">
            <template v-slot:row="scope">
              <a @click="$router.push({name: 'metricsDetail', params:{selectClass: scope.row.selectClass, id: scope.row.id}})" style="color:#18AFFF" v-if="scope.column.name == 'label'">{{ scope.row.label }}</a>
            </template>
          </hite-main-table>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="dialogIndicatorVisible = false">取消</hite-button>
        <hite-button type="primary" @click="confirmIndicator">确定</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script src="./widgetDetail.js">

</script>

<style lang="scss" scoped>
  .widgetDetail-container {
    .native-input {
      width: 46px;
    }
  }
</style>