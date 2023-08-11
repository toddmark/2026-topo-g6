<template>
  <div class="container metricsDetail-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button type="primary" @click="goback">返回</hite-button>
        <hite-permission-button type="primary" permission="monitor:indicator:edit" @click="goEdit">编辑</hite-permission-button>
      </div>
      <section class="main-content">
        <hite-form
          :model="form"
          :rules="rules"
          label-position="right"
          label-width="120px"
          ref="form"
          class="content-form"
        >
          <hite-collapse v-model="activeNames">
            <hite-collapse-item title="基本信息" name="1">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="指标标识" prop="name">
                      <hite-input v-model="form.name" readonly="readonly"></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="标记">
                      <hite-select v-model="form.flag" enum="system_flag" disabled></hite-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="指标名称" prop="label">
                      <hite-input v-model="form.label" readonly="readonly"></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="来源" prop="resourceClass">
                      <resource-meta
                        v-model="form.resourceClass"
                        :root="root"
                        disabled
                      ></resource-meta>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="指标分类" prop="type">
                      <hite-select v-model="form.type" enum="monitor_indicator_type" disabled></hite-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col>
                    <hite-form-item label="描述" prop="description">
                      <hite-input v-model="form.description" type="textarea" readonly="readonly"></hite-input>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main>
            </hite-collapse-item>
            <hite-collapse-item title="指标项" name="2">
              <main class="content">
                <hite-form-item label="指标项" prop="items">
                  <div style="border: 1px solid #20242f">
                    <hite-static-table
                      ref="table"
                      :readonly="true"
                      :value="form.items"
                      :config="form.type == 'struct'? tableConfig: tableConfigCollection"
                    >
                      <template v-slot:row="scope">
                        <hite-enum
                          v-if="scope.column.name === 'dataType'"
                          v-model="scope.row.dataType"
                          enum="monitor_indicator_data_type"
                        ></hite-enum>
                        <hite-enum
                          v-if="scope.column.name === 'isCounter'"
                          v-model="scope.row.isCounter"
                          :options="is_counter_options"
                        ></hite-enum>
                        <hite-checkbox v-if="scope.column.name =='isKey'" v-model="scope.row.isKey" disabled></hite-checkbox>
                        <hite-checkbox v-if="scope.column.name =='isConfig'" v-model="scope.row.isConfig" disabled></hite-checkbox>
                        <hite-checkbox v-if="scope.column.name =='isPerformance'" v-model="scope.row.isPerformance" disabled></hite-checkbox>
                      </template>
                    </hite-static-table>
                  </div>
                </hite-form-item>
              </main>
            </hite-collapse-item>
            <hite-collapse-item title="程序信息" name="3">
              <main class="content">
                <hite-form-item label="程序">
                  <div style="border: 1px solid #20242f">
                    <hite-static-table ref="table" v-model="programData" :config="programTableConfig">
                    </hite-static-table>
                  </div>
                </hite-form-item> 
              </main>
            </hite-collapse-item>
          </hite-collapse>
        </hite-form>
      </section>
    </section>
    <hite-dialog 
      title="查看匹配条件"
      :visible.sync="filterExpressVisible" 
      width="880px"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      @close="filterExpressVisible = false"
      destroy-on-close>
      <div class="dialog-wrapper">
        <div class="dialog-table">
          <hite-filter-panel v-model="filterConditions" :columns="[]" :headerTitles="['参数', '属性名称', '比较符', '阈值', '关联条件']" readonly></hite-filter-panel>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="primary" @click="filterExpressVisible = false">确定</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script src="./metricsDetail.js">
</script>

<style lang="scss" scoped>
.metricsDetail-container {
  .el-table {
    background-color: #2c303b;
    border: none;
    border-collapse: collapse;
  }
  .a-wrapper {
    line-height: 36px;
  }
  .pagination {
    margin-left: 24px;
    margin-right: 24px;
    display: flex;
    justify-content: flex-end;
  }

  .dialog-wrapper {
    height: 100%;
    display: flex;
    flex-direction: column;
  }

  .table_first {
    color: #1890ff;
  }
}
</style>