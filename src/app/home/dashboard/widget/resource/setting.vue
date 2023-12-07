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
                  <hite-col :span="12">
                    <hite-form-item label="资源类型" prop="resource">
                      <resource-meta
                        v-model="form.resource"
                        multiple
                        :root="root"
                      ></resource-meta>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="图表类型">
                      <el-radio-group v-model="form.chartType">
                        <el-radio label="table">
                          <div class="show-type-icon">
                            <svg-icon icon-class="wd-table" style="width: 20px; height: 20px; vertical-align: text-top;" />
                          </div>
                        </el-radio>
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
                    <hite-form-item label="属性设置" prop="propertiesArr">
                      <hite-checkbox-group v-model="form.propertiesArr">
                        <hite-checkbox label="resource">资源数量</hite-checkbox>
                        <hite-checkbox label="workingState">在线数量</hite-checkbox>
                        <hite-checkbox label="alarm">告警数量</hite-checkbox>
                      </hite-checkbox-group>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="图形属性">
                      <hite-checkbox-group v-model="form.graphProps">
                        <hite-checkbox label="showLegend">图例</hite-checkbox>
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
  </div>
</template>

<script src="./setting.js"></script>

<style lang="scss" scoped>
  .widgetDialog-container {
    .show-type-icon {
      height: 32px;
      line-height: 32px;
    }
  }
</style>