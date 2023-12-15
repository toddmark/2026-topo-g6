<template>
  <div class="container widgetDialog-container">
    <section class="main-collapse-wrapper">
      <section class="main-content">
        <hite-form :model="form" :rules="rules" label-position="right" label-width="88px" ref="form" class="content-form">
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
                  <hite-col :span="24">
                    <hite-form-item label="性能指标" prop="indicatorPageSelected">
                      <div>
                        <div class="a-wrapper" v-if="!this.form.indicatorPageSelected || this.form.indicatorPageSelected.length < 6">
                          <a @click="addIndicatorItem" style="margin-left: 12px; color: #39adff">
                            <span style="margin-left: 4px">新增</span>
                          </a>
                        </div>
                        <hite-static-table
                          ref="tableIndicatorSelected"
                          :value="form.indicatorPageSelected"
                          :config="indicatorSelectedConfig"
                        >
                          <template v-slot:row="data">
                            <resource-picker v-model="data.row.resourceId" @change="(id, val) => resourceChange(data.row, id, val)" :show-para="true" v-if="data.column.name =='resourceId'"></resource-picker>
                            <resource-meta
                              v-model="data.row.resourceClass"
                              :root="root"
                              :disabled="data.row.resourceId != -1"
                              @change="resourceClassChange(data.row)"
                              v-if="data.column.name =='resourceClass' &&  data.row.resourceId != null"
                            ></resource-meta>
                            <indicator-item-cascader v-model="data.row.config.indicatorItemArr" :meta="data.row.resourceClass" :disabled="data.row.resourceClass == null || data.row.resourceClass == ''" @change="(params) => indicatorItemChange(data.row, params)" v-if="data.column.name =='itemName' && data.row.resourceClass != null && data.row.resourceClass != ''"></indicator-item-cascader>
                            <template v-if="data.column.name =='key' && data.row.config.indicatorItemArr != null && data.row.config.indicatorItemArr.length > 0">
                              <hite-input v-model="data.row.key" @change="keyChange(data.row)" v-if="data.row.config.indicatorType === 'collection'"/>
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
                    <div class="no-label-item">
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
                    </div>
                    <!-- <hite-form-item label="" prop="dateTimeRange">
                    </hite-form-item> -->
                  </hite-col>
                  <hite-col :span="12" v-if="form.timeRange === 'few'">
                    <div class="no-label-item">
                      <div class="input-number-item">
                        <el-input-number v-model="form.fewHours" :min="1" :max="24" controls-position="right" class="input-number-input"></el-input-number>
                        <span>小时</span>
                      </div>
                    </div>
                    <!-- <hite-form-item label="" prop="few">
                    </hite-form-item> -->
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
  </div>
</template>

<script src="./setting.js"></script>

<style lang="scss" scoped>
  .widgetDialog-container {
    .input-number-item {
      display: flex;
      .input-number-input {
        flex: 1;
        margin-left: 4px;
        margin-right: 4px;
      }
    }

    .no-label-item {
      padding-right: 40px;
      margin-bottom: 5px;
      line-height: 32px;
      position: relative;
      font-size: 14px;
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