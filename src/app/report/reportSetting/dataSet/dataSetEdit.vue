<template>
  <div class="container dataSetEdit-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button type="primary" @click="goback">返回</hite-button>
        <hite-button type="primary" @click="save" :disabled="!unsave">保存</hite-button>
        <hite-button type="primary" permission="report:dataSet:add" @click="dataSetAdd">新增</hite-button>
        <hite-button type="primary" permission="report:dataSet:test" @click="testDataSet">测试</hite-button>
      </div>
      <section class="main-content">
        <hite-form :model="form" :rules="rules" label-position="right" label-width="120px" ref="form" class="content-form">
          <hite-collapse>
            <hite-collapse-item title="基本信息" name="1">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="数据集标识" prop="alias">
                      <hite-input v-model="form.alias" placeholder="请输入" disabled></hite-input>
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
                    <hite-form-item label="数据集名称" prop="name">
                      <hite-input v-model="form.name" placeholder="请输入"></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="数据源" prop="reportDataSourceId">
                      <hite-input :value="reportDataSourceName" placeholder="请选择">
                        <div class="append-icon" slot="append" @click="openReportDataSourceDialog">
                          <i class="iconfont" style="font-size: 16px; color: #39ADFF;">&#xe693;</i>
                        </div>
                      </hite-input>
                      <input v-model="form.reportDataSourceId" type="hidden" />
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-form-item label="SQL" prop="script">
                    <hite-input v-model="form.script" type="textarea" placeholder="请输入"></hite-input>
                  </hite-form-item>
                </hite-row>
                <hite-row>
                    <hite-form-item label="描述" prop="description">
                      <hite-input v-model="form.description" type="textarea" placeholder="请输入"></hite-input>
                    </hite-form-item>
                </hite-row>
              </main> 
            </hite-collapse-item>
          </hite-collapse>
        </hite-form>
      </section>
    </section>
    <hite-dialog title="数据源" :visible.sync="dialogReportDataSourceVisible" width="1275px" height="80%" @close="dialogReportDataSourceVisible = false">
      <div class="dialog-wrapper">
        <div class="dialog-table">
          <hite-main-table ref="table" v-model="tableConfig" :page="page" @load="getDataSourceList">
          </hite-main-table>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="dialogReportDataSourceVisible = false">取消</hite-button>
        <hite-button type="primary" @click="confirmAccount">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog title="测试结果" :visible.sync="dialogTestVisible" width="80%" @close="closeTestDialog">
      <div class="dialog-wrapper">
        <div class="dialog-table">
          <hite-static-table ref="accountTable" v-model="testTableData" :config="testTableConfig">
          </hite-static-table>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="closeTestDialog">关闭</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script src="./dataSetEdit.js">

</script>

<style lang="scss" scoped>
  .dataSetEdit-container {
  }
  .dialog-wrapper {
    height: 100%;
    display: flex;
    flex-direction: column;
  }
  
</style>