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
                    <hite-form-item label="资源" :prop="dashboardType == 'dashboard'? 'resourceId': ''">
                      <resource-picker v-model="form.resourceId" :meta="form.resourceClass" @change="resourceChange" :show-para="true"></resource-picker>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12" v-if="form.resourceId != null">
                    <hite-form-item label="资源类型" prop="resourceClass">
                      <resource-meta
                        v-model="form.resourceClass"
                        :root="root"
                        :disabled="form.resourceId != -1"
                        @change="resourceClassChange"
                      ></resource-meta>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row v-if="form.resourceClass != null && form.resourceClass != ''">
                  <hite-col :span="12">
                    <hite-form-item label="指标" prop="indicator">
                      <indicator-select v-model="form.indicatorName" :meta="form.resourceClass" @load="loadIndicator"></indicator-select>
                      <!-- <hite-reference :items="form.indicator" paramKey="name" paramLabel="label" @closeItem="closeIndicator" placeholder="请选择">
                        <div class="append-icon" @click="openIndicatorDialog">
                          <i class="iconfont" style="font-size: 16px; color: #39ADFF;">&#xe693;</i>
                        </div>
                      </hite-reference> -->
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row v-if="form.resourceClass != null && form.resourceClass != ''">
                  <hite-col :span="24">
                    <hite-form-item label="指标项" prop="indicatorItem">
                      <!-- <hite-select v-model="form.indicatorItem" :options="metricsItemsColumns" multiple @change="indicatorItemChange"></hite-select> -->
                    
                      <hite-static-table
                          ref="indicatorItemTable"
                          :value="metricsItemsColumns"
                          :config="indicatorItemTableConfig"
                        >
                        <template v-slot:row="data">
     
                        </template>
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
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="分页" prop="isPage">
                      <hite-checkbox v-model="form.isPage"></hite-checkbox>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="默认分页" prop="defaultPageSize">
                      <hite-select v-model="form.defaultPageSize" :options="pageSizeOptions"></hite-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main> 
            </hite-collapse-item>
          </hite-collapse>
        </hite-form>
      </section>
    </section>

    <hite-dialog title="指标" :visible.sync="dialogIndicatorVisible" width="90%" height="80%">
      <div class="dialog-wrapper">
        <div class="dialog-table">
          <hite-main-table ref="indicatorTable" v-model="tableConfig" :page="page" @load="getMetricsList" v-if="dialogIndicatorVisible">
            <template v-slot:row="scope">
              <a @click="$router.push({name: 'metricsDetail', params:{selectClass: form.resourceClass, id: scope.row.id}})" style="color:#18AFFF" v-if="scope.column.name == 'label'">{{ scope.row.label }}</a>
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

<script src="./setting.js"></script>

<style lang="scss" scoped>
</style>