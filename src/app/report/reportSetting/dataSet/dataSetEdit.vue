<template>
  <div class="container dataSetEdit-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button type="primary" @click="goback">返回</hite-button>
        <hite-button type="primary" @click="save">保存</hite-button>
        <hite-button type="primary" @click="dataSetAdd">新增</hite-button>
        <hite-button type="primary" @click="testDataSet">测试</hite-button>
      </div>
      <section class="main-content">
        <hite-form :model="form" :rules="rules" label-position="right" label-width="120px" ref="form" class="content-form">
          <hite-collapse v-model="activeNames">
            <hite-collapse-item title="基本信息" name="1">
              <main class="content">
                <el-row>
                  <el-col :span="12">
                    <hite-form-item label="数据集标识" prop="alias">
                      <hite-input v-model="form.alias"></hite-input>
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item label="标记">
                      <el-select v-model="form.flag" disabled>
                        <el-option label="系统" value="1"></el-option>
                        <el-option label="自定义" value="2"></el-option>
                      </el-select>
                    </hite-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="12">
                    <hite-form-item label="数据集名称" prop="name">
                      <hite-input v-model="form.name"></hite-input>
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item label="数据源" prop="reportDataSourceId">
                      <el-select v-model="form.reportDataSourceId">
                        <el-option label="ERP数据库" :value="1"></el-option>
                        <el-option label="OA数据库" :value="2"></el-option>
                      </el-select>
                    </hite-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <hite-form-item label="SQL" prop="script">
                    <hite-input v-model="form.script" type="textarea"></hite-input>
                  </hite-form-item>
                </el-row>
                <el-row>
                    <hite-form-item label="描述" prop="description">
                      <hite-input v-model="form.description" type="textarea"></hite-input>
                    </hite-form-item>
                </el-row>
              </main> 
            </hite-collapse-item>
          </hite-collapse>
        </hite-form>
      </section>
    </section> 
    <hite-dialog title="测试结果" :visible.sync="dialogTestVisible" width="80%" height="80%" append-to-body>
      <div class="dialog-wrapper">
        <div class="account-table">
          <el-table
            :data="testTableData"
            :header-cell-style="headerrowClass"
            :row-key="getRowKeys"
            ref="accountTable"
            border
          >
            <el-table-column
              v-for="(item, index) in testTableDataCols"
              :key="index"
              :prop="item"
              :label="item"
              label-class-name="label-column"
            >
            </el-table-column>
          </el-table>
        </div>
        <div class="handle-box">
          <hite-button class="button-before" @click="closeTestDialog">
            <span class="fonts-add"> 关闭 </span>
          </hite-button>
        </div>
      </div>
    </hite-dialog>
  </div>
</template>

<script src="./dataSetEdit.js">

</script>

<style lang="scss" scoped>
  .dataSetEdit-container {
    .btns-wrapper {
      margin-bottom: 12px;
    }
  }
  .dialog-wrapper {
    height: 100%;
    display: flex;
    flex-direction: column;
  }
  .account-table {
      margin-left: 24px;
      margin-right: 24px;
      flex: 1;
      overflow: auto;
  }
  
  .table_first {
      color: #1890FF;
  }
  
  //按钮部分
  .button-before {
      z-index: 999;
      position: relative;
      width: 56px;
      height: 32px;
      background: #147BF4;
      border-radius: 4px 4px 4px 4px;
      opacity: 1;
      border: 1px solid #1890FF;
  }
  
  
  .button-before:focus {
      z-index: 999;
      position: relative;
      width: 56px;
      height: 32px;
      background: #18AFFF;
      border-radius: 4px 4px 4px 4px;
      opacity: 1;
  
  }
  
  .button-before:hover {
      z-index: 999;
      position: relative;
      width: 56px;
      height: 32px;
      background: #18AFFF;
      border-radius: 4px 4px 4px 4px;
      opacity: 1;
  
  }
  
  .fonts-add {
      width: 24px;
      height: 18px;
      font-size: 12px;
      font-family: PingFang SC-Regular, PingFang SC;
      font-weight: 400;
      color: #FFFFFF;
      line-height: 18px;
  }
</style>