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
                  <hite-col :span="12">
                    <hite-form-item label="告警等级">
                      <hite-checkbox-group v-model="form.alarmLevel">
                        <hite-checkbox label="5"><span class="urgency">紧急</span></hite-checkbox>
                        <hite-checkbox label="4"><span class="senior">高级</span></hite-checkbox>
                        <hite-checkbox label="3"><span class="lurgency">普通</span></hite-checkbox>
                        <hite-checkbox label="2"><span class="general">警告</span></hite-checkbox>
                        <hite-checkbox label="1"><span class="hint">提示</span></hite-checkbox>
                      </hite-checkbox-group>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="图表类型">
                      <el-radio-group v-model="form.chartType">
                        <el-radio label="bar">
                          <div class="show-type-icon">
                            <svg-icon icon-class="wd-bar" style="width: 20px; height: 20px; vertical-align: text-top;" />
                          </div>
                        </el-radio>
                        <el-radio label="pie">
                          <div class="show-type-icon">
                            <svg-icon icon-class="wd-pie" style="width: 20px; height: 20px; vertical-align: text-top;" />
                          </div>
                        </el-radio>
                        <el-radio label="line">
                          <div class="show-type-icon">
                            <svg-icon icon-class="wd-line" style="width: 20px; height: 20px; vertical-align: text-top;" />
                          </div>
                        </el-radio>
                      </el-radio-group>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="图形属性">
                      <hite-checkbox-group v-model="form.graphProps">
                        <hite-checkbox label="showUnit">单位</hite-checkbox>
                        <hite-checkbox label="showLegend" v-if="form.chartType != 'bar' && form.chartType != 'line'">图例</hite-checkbox>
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
    <template v-if="step === 2">
      <bar-chart v-if="form.chartType === 'bar'" :settingData="form"/>
      <pie-chart v-if="form.chartType === 'pie'" :settingData="form"/>
      <line-chart v-if="form.chartType === 'line'" :settingData="form"/>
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
    .urgency {
      color: #F84040;
    }
    .senior {
      color: #AC2DE9;
    }
    .lurgency {
      color: #F88240;
    }
    .general {
      color: #F2EB40;
    }
    .hint {
      color: #44B2FF;
    }
  }
</style>