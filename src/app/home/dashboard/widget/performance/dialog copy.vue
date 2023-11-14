<template>
  <div class="container widgetDialog-container">
    <section class="main-collapse-wrapper">
      <section class="main-content">
        <hite-form :model="form" :rules="rules" label-position="right" label-width="88px" ref="form" class="content-form">
          <hite-collapse>
            <hite-collapse-item title="基本配置" name="1">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="面板名称" prop="label">
                      <hite-input v-model="form.label"></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="显示标题">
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
                  <hite-col :span="12">
                    <hite-form-item label="时间范围" prop="timeRange">
                      <hite-select v-model="form.timeRange" :options="timeRangeOptions" @change="timeRangeChange"></hite-select>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12" v-if="form.timeRange === 'custom'">
                    <hite-form-item label="自定义时间段" prop="dateTimeRange">
                      <el-date-picker
                        v-model="form.dateTimeRange"
                        type="datetimerange"
                        range-separator="至"
                        start-placeholder="开始日期"
                        end-placeholder="结束日期"
                        :picker-options="pickerOptions"
                        >
                      </el-date-picker>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12" v-if="form.timeRange === 'few'">
                    <hite-form-item label="小时计算器" prop="few">
                      <div class="input-number-item">
                        <span>近</span>
                        <el-input-number v-model="form.fewHours" :min="0" controls-position="right" :precision="2" class="input-number-input"></el-input-number>
                        <span>小时</span>
                      </div>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="24">
                    <hite-form-item label="性能指标" prop="indicatorPageSelected">
                      <div>
                        <div class="a-wrapper">
                          <a @click="add" style="margin-left: 12px; color: #39adff">
                            <svg-icon
                              icon-class="addIndicatorItem"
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
                          <hite-reference :items="data.row.config" paramKey="resourceLabel" paramLabel="resourceLabel" @closeItem="closeIndicatorResource(data.row)" placeholder="请选择" v-if="data.column.name =='itemName'">
                            <div class="append-icon" @click="popMetricsDialog(data.row)">
                              <svg-icon
                                icon-class="select"
                                style="width: 16px; height: 16px"
                                class-name="icon-search"
                              />
                            </div>
                          </hite-reference>
                        </template>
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
    <hite-dialog title="资源" :visible.sync="resourceFormVisible" width="560px" @close="closeResourceDialog">
      <div class="dialog-wrapper">
        <hite-form :model="resourceForm" label-position="left" label-width="80px" ref="newMetricsForm" class="dialog-form">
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
            <hite-form-item label="选择资源" prop="itemName">
              <hite-main-table ref="resourceTable" v-if="resourceFormVisible" v-model="resource.config" :page="resource.page" @load="loadResourcePage">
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
    <hite-dialog title="指标" :visible.sync="newMetricsVisible" width="560px">
      <div class="dialog-wrapper">
        <hite-form :model="newMetricsForm" :rules="newMetricsForm.indicatorType === 'struct'? newMetricsRules: newMetricsCollectionRules" label-position="left" label-width="80px" ref="newMetricsForm" class="dialog-form">
          <hite-row>
            <hite-form-item label="指标" prop="indicator">  
              <!-- <hite-input :value="newMetricsForm.indicatorLabel" placeholder="请选择">
                <div class="append-icon" slot="append" @click="openDialogIndicator">
                  <svg-icon
                    icon-class="select"
                    style="width: 16px; height: 16px"
                    class-name="icon-search"
                  />
                </div>
              </hite-input> -->
              <el-select v-model="currentValue" filterable placeholder="请选择" clearable :disabled="disabled">
                <el-option v-for="item in options" :key="item.value" :label="item.label" :value="item.value">
                  <span style="float: left">{{ item.label }}</span>
                  <span style="float: right;">{{ item.value }}</span>
                </el-option>
              </el-select>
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
    <!-- <hite-dialog title="选择指标" :visible.sync="dialogIndicatorVisible" width="1275px">
      <div class="dialog-wrapper">
        <div class="dialog-table">
          <hite-main-table ref="indicatorTable" v-if="dialogIndicatorVisible" v-model="indicatorTableConfig" :page="indicatorPage" @load="getIndicatorList">
            <template v-slot:row="scope">
              <a @click="$router.push({name: 'metricsDetail', params:{selectClass: scope.row.resourceClass, id: scope.row.id}})" style="color:#18AFFF" v-if="scope.column.name == 'label'">{{ scope.row.label }}</a>
            </template>
          </hite-main-table>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="dialogIndicatorVisible = false">取消</hite-button>
        <hite-button type="primary" @click="confirmIndicator">确定</hite-button>
      </div>
    </hite-dialog> -->
  </div>
</template>

<script src="./dialog.js"></script>

<style lang="scss" scoped>
  .input-number-item {
    display: flex;
    .input-number-input {
      flex: 1;
      margin-left: 4px;
      margin-right: 4px;
    }
  }
</style>