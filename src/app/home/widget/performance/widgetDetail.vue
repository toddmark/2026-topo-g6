<template>
  <div class="container widgetDetail-container">
    <section class="main-collapse-wrapper" v-if="step === 1">
      <section class="main-content">
        <hite-form :model="form" :rules="rules" label-position="right" label-width="88px" ref="form" class="content-form">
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
                  <hite-col :span="24">
                    <hite-form-item label="性能指标" prop="indicatorPageSelected">
                      <div>
                        <div class="a-wrapper">
                          <a @click="addIndicatorItem" style="margin-left: 12px; color: #39adff">
                            <svg-icon
                              icon-class="add"
                              style="width: 16px; height: 16px"
                              class-name="add"
                            /><span style="margin-left: 4px">新增</span>
                          </a>
                        </div>
                        <hite-static-table
                          ref="tableIndicatorSelected"
                          :value="form.indicatorPageSelected"
                          :config="indicatorSelectedConfig"
                        >
                        <template v-slot:row="data">
                          <hite-reference :items="data.row.config" paramKey="resourceLabel" paramLabel="resourceLabel" @closeItem="closeIndicatorResource(data.row)" placeholder="请选择" v-if="data.column.name =='resourceId'">
                            <div class="append-icon" @click="openResourceDialog(data.row)">
                              <svg-icon
                                icon-class="select"
                                style="width: 16px; height: 16px"
                                class-name="icon-search"
                              />
                            </div>
                          </hite-reference>
                          <hite-reference :items="data.row.config" paramKey="itemNameLabel" paramLabel="itemNameLabel" @closeItem="closeIndicatorItemName(data.row)" placeholder="请选择" v-if="data.column.name =='itemName'">
                            <div class="append-icon" @click="popMetricsDialog(data.row)">
                              <svg-icon
                                icon-class="select"
                                style="width: 16px; height: 16px"
                                class-name="icon-search"
                              />
                            </div>
                          </hite-reference>
                          <template v-if="data.column.name =='key'">
                            <hite-input v-model="data.row.key" @change="keyChange(data.row)" v-if="data.row.config.indicatorType === 'collection'"/>
                            <span v-else></span>
                          </template>
                        </template>
                        </hite-static-table>
                      </div>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="时间范围" prop="timeRange">
                      <hite-select v-model="form.timeRange" :options="timeRangeOptions" @change="timeRangeChange"></hite-select>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12" v-if="form.timeRange === 'custom'">
                    <hite-form-item label="自定义" prop="dateTimeRange">
                      <el-date-picker
                        v-model="form.dateTimeRange"
                        type="datetimerange"
                        range-separator="至"
                        start-placeholder="开始日期"
                        end-placeholder="结束日期"
                        :picker-options="pickerOptions"
                        :default-time="['00:00:00', '00:00:00']"
                        popper-class="hidden-minus-date-picker"
                        format="yyyy-MM-dd HH"
                        >
                      </el-date-picker>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12" v-if="form.timeRange === 'few'">
                    <hite-form-item label="最近" prop="few">
                      <div class="input-number-item">
                        <el-input-number v-model="form.fewHours" :min="1" :max="24" controls-position="right" class="input-number-input"></el-input-number>
                        <span>小时</span>
                      </div>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="图形属性">
                      <hite-checkbox-group v-model="form.graphProps">
                        <hite-checkbox label="showUnit">单位</hite-checkbox>
                        <hite-checkbox label="showLegend">图例</hite-checkbox>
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
    <template v-if="step === 2">
      <line-chart :settingData="form"/>
    </template>
    <hite-dialog title="资源" :visible.sync="resourceFormVisible" width="1100px" @close="closeResourceDialog">
      <div class="dialog-wrapper">
        <hite-form :model="resourceForm" label-position="left" label-width="80px" ref="resourceForm" class="dialog-form">
          <hite-row>
            <hite-col :span="12">
              <hite-form-item label="资源类型" prop="resourceClass">
                <resource-meta
                  v-model="resourceForm.resourceClass"
                  :root="root"
                  @change="indicatorResourceClassChange"
                ></resource-meta>
              </hite-form-item>
            </hite-col>
          </hite-row>
          <hite-row>
            <hite-form-item label="选择资源" prop="resourceId">
              <hite-main-table ref="resourceTable" v-if="resourceFormVisible && resourceForm.resourceClass != null && resourceForm.resourceClass != ''" :searchBar="false" v-model="resource.config" :page="resource.page" @load="loadResourcePage">
              </hite-main-table>
            </hite-form-item>
          </hite-row>
        </hite-form>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="closeResourceDialog">取消</hite-button>
        <hite-button type="primary" @click="confirmResource">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog title="指标" :visible.sync="newMetricsVisible" width="1200px" @close="closeMetricsDialog">
      <div class="dialog-wrapper">
        <hite-form :model="newMetricsForm" :rules="newMetricsRules" label-position="left" label-width="80px" ref="newMetricsForm" class="dialog-form">
          <hite-row>
            <hite-col :span="12">
              <hite-form-item label="指标" prop="name">  
                <el-select v-model="newMetricsForm.indicatorId" filterable placeholder="请选择" clearable @change="indicatorMetricsChange" style="width: 100%;">
                  <el-option v-for="item in indicatorPage" :key="item.id" :label="item.label" :value="item.id">
                    <span style="float: left">{{ item.name }}</span>
                    <span style="float: right;">{{ item.label }}</span>
                  </el-option>
                </el-select>
              </hite-form-item>
            </hite-col>
          </hite-row>
          <hite-row>
            <hite-form-item label="指标项" prop="itemName">
              <hite-static-table
                ref="metricsItemsTable"
                :value="metricsItemsColumns"
                :config="newMetricsForm.nameType == 'struct'? indicatorItemTableConfig: indicatorItemTableConfigCollection"
                v-if="newMetricsForm.indicatorId != null"
              >
                <template v-slot:row="scope">
                  <hite-select
                    v-if="scope.column.name === 'isCounter'"
                    v-model="scope.row.isCounter"
                    :options="is_counter_options"
                  ></hite-select>
                  <enum-select v-if="scope.column.name === 'dict' && scope.row.dataType == 'enum'" v-model="scope.row.dict" disabled></enum-select>
                  <hite-checkbox v-if="scope.column.name =='isKey'" v-model="scope.row.isKey" disabled></hite-checkbox>
                  <hite-checkbox v-if="scope.column.name =='isConfig'" v-model="scope.row.isConfig" disabled></hite-checkbox>
                  <hite-checkbox v-if="scope.column.name =='isPerformance'" v-model="scope.row.isPerformance" disabled></hite-checkbox>
                </template>
              </hite-static-table>
            </hite-form-item>
          </hite-row>
        </hite-form>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="closeMetricsDialog">取消</hite-button>
        <hite-button type="primary" @click="confirmNewMetrics">确定</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script src="./widgetDetail.js">

</script>

<style lang="scss" scoped>
  .widgetDetail-container {
    .input-number-item {
      display: flex;
      .input-number-input {
        flex: 1;
        margin-left: 4px;
        margin-right: 4px;
      }
    }
  }
</style>
<style lang="scss">
  .hidden-minus-date-picker {
    .el-date-range-picker__time-header {
      .el-date-range-picker__editors-wrap {
        .el-date-range-picker__time-picker-wrap:nth-child(n + 2) {
          .el-time-panel {
            .el-time-panel__content {
              .el-time-spinner {
                .el-time-spinner__wrapper {
                  width: 100%;
                  &:nth-child(n + 2) {
                    display: none;
                  }
                }
              }
            }
          }
        }
      }
    }
  }
</style>