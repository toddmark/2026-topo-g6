<template>
  <div class="container widgetDialog-container">
    <section class="main-collapse-wrapper">
      <section class="main-content">
        <hite-form :model="form" :rules="rules" label-position="right" label-width="88px" ref="form" class="content-form">
          <hite-collapse>
            <setting :form="form"/>
            <hite-collapse-item title="配置信息" name="2">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="资源名称" prop="resourceId">
                      <resource-picker v-model="form.resourceId" @change="resourceChange" :show-para="true"></resource-picker>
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
                      <indicator-select :value="form.indicator" :meta="form.resourceClass" @load="loadIndicator"></indicator-select>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12" v-if="form.indicatorItem != null && form.indicatorItem.length > 0 && form.indicatorType == 'struct'">
                    <hite-form-item label="布局" prop="layout">
                      <el-radio-group v-model="form.layout">
                        <el-radio :label="1">一行一列</el-radio>
                        <el-radio :label="2">一行两列</el-radio>
                      </el-radio-group>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row v-if="form.resourceClass != null && form.resourceClass != ''">
                  <hite-col :span="24">
                    <hite-form-item label="指标项" prop="indicatorItem">
                      <hite-static-table
                          ref="indicatorItemTable"
                          :value="form.metricsItemsPage"
                          :config="form.indicatorType == 'struct'? structIndicatorItemTableConfig: collectionIndicatorItemTableConfig"
                          @onManualSelectChange="indicatorItemSelectChange"
                          @onManualSelectAllChange="indicatorItemSelectChange"
                          @rank-change="rankChange"
                        >
                        <template v-slot:row="scope">
                          <hite-checkbox v-if="scope.column.name =='filtrate'" v-model="scope.row.filtrate" @change="filtrateChange(scope.row, $event)"></hite-checkbox>
                          <template v-if="scope.column.name =='filterContent'">
                            <hite-select v-model="scope.row.filterContent" :options="scope.row.filterContentOptions" allow-create filterable default-first-option multiple placeholder="请选择" @change="changeFilterContentOptions($event, scope.row)" v-if="scope.row.filtrate"></hite-select>
                          </template>
                          <hite-checkbox v-if="scope.column.name =='unitConverter'" v-model="scope.row.unitConverter"></hite-checkbox>
                          <hite-checkbox v-if="scope.column.name =='sortable'" v-model="scope.row.sortable"></hite-checkbox>
                        </template>
                      </hite-static-table>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row v-if="form.indicatorItem != null && form.indicatorItem.length > 0 && form.indicatorType == 'collection'">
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
                <hite-row v-if="form.indicatorItem != null && form.indicatorItem.length > 0 && form.indicatorType == 'collection'">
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
  </div>
</template>

<script src="./setting.js"></script>

<style lang="scss" scoped>
</style>