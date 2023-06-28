<template>
  <div class="container metricsEdit-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button type="primary" @click="goback">返回</hite-button>
        <hite-button type="primary" @click="save">保存</hite-button>
        <hite-permission-button type="primary" permission="monitor:indicator:add" @click="metricsAdd">新增</hite-permission-button>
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
                      <hite-input v-model="form.name" placeholder="请输入" readonly="readonly"></hite-input>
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
                      <hite-input v-model="form.label" placeholder="请输入"></hite-input>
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
                      <hite-select v-model="form.type" enum="monitor_indicator_type" placeholder="请选择"></hite-select>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="程序" prop="programDataId">
                      <hite-mul-clear-input :items="form.programData" paramKey="id" paramLabel="label" @closeItem="closeProgram" placeholder="请选择">
                        <div class="append-icon" @click="dialogProgramVisible=true">
                          <svg-icon
                            icon-class="select"
                            style="width: 16px; height: 16px"
                            class-name="icon-search"
                          />
                        </div>
                      </hite-mul-clear-input>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col>
                    <hite-form-item label="描述" prop="description">
                      <hite-input v-model="form.description" type="textarea" placeholder="请输入"></hite-input>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main>
            </hite-collapse-item>
            <hite-collapse-item title="指标项" name="2">
              <main class="content">
                <hite-form-item label="指标项" prop="items">
                  <div style="border: 1px solid #20242f">
                    <div class="a-wrapper">
                      <a
                        @click="createItems"
                        style="margin-left: 12px; color: #39adff"
                      >
                        <svg-icon
                          icon-class="add"
                          style="width: 16px; height: 16px"
                          class-name="add"
                        /><span style="margin-left: 4px">新增</span></a
                      >
                    </div>

                    <hite-static-table
                      ref="table"
                      :value="form.items"
                      :config="form.type == 'struct'? tableConfig: tableConfigCollection"
                    >
                      <template v-slot:row="scope">
                        <hite-select
                          v-if="scope.column.name === 'dataType'"
                          v-model="scope.row.dataType"
                          enum="monitor_indicator_data_type"
                        ></hite-select>
                        <hite-select
                          v-if="scope.column.name === 'isCounter'"
                          v-model="scope.row.isCounter"
                          :options="is_counter_options"
                        ></hite-select>
                        <hite-checkbox v-if="scope.column.name =='isKey'" v-model="scope.row.isKey"></hite-checkbox>
                        <hite-checkbox v-if="scope.column.name =='isConfig'" v-model="scope.row.isConfig"></hite-checkbox>
                        <hite-checkbox v-if="scope.column.name =='isPerformance'" v-model="scope.row.isPerformance"></hite-checkbox>
                      </template>
                    </hite-static-table>
                  </div>
                </hite-form-item>
              </main>
            </hite-collapse-item>
          </hite-collapse>
        </hite-form>
      </section>
    </section>
    <hite-dialog title="程序" :visible.sync="dialogProgramVisible" width="1275px" height="80%" append-to-body destroy-on-close>
      <div class="dialog-wrapper">
        <div class="account-table">
          <hite-main-table ref="table" v-model="programTableConfig" :page="programPage" @load="getProgramList">
          </hite-main-table>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="dialogProgramVisible = false">取消</hite-button>
        <hite-button type="primary" @click="confirmProgram">确定</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script src="./metricsEdit.js">
</script>

<style lang="scss" scoped>
.metricsEdit-container {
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