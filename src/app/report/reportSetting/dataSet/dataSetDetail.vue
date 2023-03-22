<template>
  <div class="container dataSetDetail-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button type="primary" @click="goback">返回</hite-button>
        <hite-permission-button type="primary" permission="report:dataSet:edit" @click="goEdit">编辑</hite-permission-button>
        <hite-permission-button type="primary" permission="report:dataSet:test" @click="testDataSet">测试</hite-permission-button>
      </div>
      <section class="main-content">
        <hite-form :model="form" :rules="rules" label-position="right" label-width="120px" ref="form" class="content-form">
          <hite-collapse v-model="activeNames">
            <hite-collapse-item title="基本信息" name="1">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="数据集标识" prop="alias">
                      <hite-input v-model="form.alias" readonly="readonly"></hite-input>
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
                      <hite-input v-model="form.name" readonly="readonly"></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="数据源" prop="reportDataSourceId">
                      <hite-input v-model="reportDataSourceName" readonly="readonly"></hite-input>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-form-item label="SQL" prop="script">
                    <hite-input v-model="form.script" type="textarea" readonly="readonly"></hite-input>
                  </hite-form-item>
                </hite-row>
                <hite-row>
                    <hite-form-item label="描述" prop="description">
                      <hite-input v-model="form.description" type="textarea" readonly="readonly"></hite-input>
                    </hite-form-item>
                </hite-row>
              </main> 
            </hite-collapse-item>
          </hite-collapse>
        </hite-form>
      </section>
    </section> 
    <hite-dialog title="测试结果" :visible.sync="dialogTestVisible" width="80%" height="80%" append-to-body destroy-on-close>
      <div class="dialog-wrapper">
        <div class="account-table">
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

<script src="./dataSetDetail.js">

</script>

<style lang="scss" scoped>
  .dataSetDetail-container {
  }
  .dialog-wrapper {
    height: 100%;
    display: flex;
    flex-direction: column;
  }
  .account-table {
      flex: 1;
      overflow: auto;
  }
  
  .table_first {
      color: #1890FF;
  }
  
</style>