<template>
  <div class="container dictionaryDetail-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button type="primary" @click="goback">返回</hite-button>
        <hite-button type="primary" @click="goEdit">编辑</hite-button>
      </div>
      <section class="main-content">
        <el-form :model="form" :rules="rules" label-position="right" label-width="120px" ref="form" class="content-form">
          <el-collapse v-model="activeNames">
            <el-collapse-item title="基本信息" name="1">
              <main class="content">
                <el-row>
                  <el-col :span="12">
                    <el-form-item label="字典标识" prop="name">
                      <el-input v-model="form.name" readonly="readonly"></el-input>
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="标记">
                      <el-select v-model="form.flag" disabled>
                        <el-option label="系统" value="1"></el-option>
                        <el-option label="自定义" value="2"></el-option>
                      </el-select>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="12">
                    <el-form-item label="字典名称" prop="label">
                      <el-input v-model="form.label" readonly="readonly"></el-input>
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="数据类型" prop="dataType">
                      <el-input v-model="form.dataType" readonly="readonly"></el-input>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row>
                </el-row>
                <el-row>
                  <el-col>
                    <el-form-item label="描述" prop="description">
                      <el-input v-model="form.description" readonly="readonly"></el-input>
                    </el-form-item>
                  </el-col>
                </el-row>
              </main> 
            </el-collapse-item>
            <el-collapse-item title="选项信息" name="2">
              <main class="content">
                <el-table
                  max-height="650"
                  :data="form.options"
                  :header-cell-style="headerrowClass"
                  :row-key="getRowKeys"
                  :border="true"
                >
                  <el-table-column
                    prop="label"
                    label="选项名称"
                    width="183"
                    min-width="50"
                    class-name="blue-column"
                    label-class-name="label-column"
                  >
                    <template slot-scope="scope">
                      <el-input v-model="scope.row.label" readonly="readonly"></el-input>
                    </template>
                  </el-table-column>
                  <el-table-column
                    prop="value"
                    label="选项值"
                    width="262"
                    min-width="70"
                    label-class-name="label-column"
                  >
                    <template slot-scope="scope">
                      <el-input v-model="scope.row.value" readonly="readonly"></el-input>
                    </template>
                  </el-table-column>
                  <el-table-column
                    prop="description"
                    label="描述"
                    width="262"
                    min-width="70"
                    label-class-name="label-column"
                  >
                    <template slot-scope="scope">
                      <el-input v-model="scope.row.description" readonly="readonly"></el-input>
                    </template>
                  </el-table-column>
                  <!-- <el-table-column
                    prop="optionType"
                    label="标记"
                    width="183"
                    min-width="50"
                    label-class-name="label-column"
                  >
                    <template slot-scope="scope">
                      <span>{{ scope.row.optionType == '1'? '系统': '自定义' }}</span>
                    </template>
                  </el-table-column>
                  <el-table-column
                    prop="updatedTime"
                    label="更新时间"
                    width="183"
                    min-width="50"
                    label-class-name="label-column"
                  >
                  </el-table-column> -->
                </el-table>
              </main> 
            </el-collapse-item>
          </el-collapse>
        </el-form>
      </section>
    </section> 
</div>

</template>

<script src="./dictionaryDetail.js">

</script>

<style lang="scss" scoped>
  .dictionaryDetail-container {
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