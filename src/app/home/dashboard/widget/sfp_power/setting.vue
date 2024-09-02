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
                      <resource-picker v-model="form.resourceId" :meta="form.resourceClass" :show-para="true"></resource-picker>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="24">
                    <hite-form-item label="指标项" prop="indicatorItem">
                      <hite-static-table
                          ref="indicatorItemTable"
                          :value="form.metricsItemsPage"
                          :config="indicatorItemTableConfig"
                          @onManualSelectChange="indicatorItemSelectChange"
                          @onManualSelectAllChange="indicatorItemSelectChange"
                          @rank-change="rankChange"
                        >
                        <template v-slot:row="scope">
                          <hite-checkbox v-if="scope.column.name =='unitConverter'" v-model="scope.row.unitConverter"></hite-checkbox>
                          <hite-checkbox v-if="scope.column.name =='sortable'" v-model="scope.row.sortable"></hite-checkbox>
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
  </div>
</template>

<script src="./setting.js"></script>

<style lang="scss" scoped>
</style>