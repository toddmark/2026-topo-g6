<template>
  <div class="container dictionaryDetail-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button type="primary" @click="goback">返回</hite-button>
        <hite-button type="primary" @click="goEdit">编辑</hite-button>
        <hite-button type="primary" @click="dictionaryAdd">新增</hite-button>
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
                    <hite-form-item label="字典标识" prop="name">
                      <hite-input
                        v-model="form.name"
                        readonly="readonly"
                      ></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="标记">
                      <!-- <hite-input placeholder="自定义" disabled></hite-input> -->
                      <hite-select
                        v-model="form.flag"
                        :options="flag_options"
                        :disabled="true"
                      ></hite-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="字典名称" prop="label">
                      <hite-input
                        v-model="form.label"
                        readonly="readonly"
                      ></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="数据类型" prop="dataType">
                      <!-- <hite-input v-model="form.dataType"></hite-input> -->
                      <hite-select
                        v-model="form.dataType"
                        :options="dataType_options"
                        :disabled="true"
                      ></hite-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row> </hite-row>
                <hite-row>
                  <hite-col>
                    <hite-form-item label="描述" prop="description">
                      <hite-input
                        v-model="form.description"
                        type="textarea"
                        autosize
                        readonly="readonly"
                      ></hite-input>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main>
            </hite-collapse-item>
            <hite-collapse-item title="选项信息" name="2">
              <main class="content">



                <hite-static-table ref="table" :readonly="true" :value="form.options" :config="tableConfig">
                  <template slot-scope="scope" slot='row'>
                    <div>
                      <hite-select
                        v-if="form.dataType == 'boolean'"
                        v-model="scope.row.value"
                        :options="boolean_options"
                        placeholder="false"
                        :readonly="true"
                      ></hite-select>
                      <hite-input
                        v-else
                        v-model="scope.row.value"
                        placeholder="请输入"
                        :readonly="true"
                      ></hite-input>
                    </div>
                </template>
                </hite-static-table>
                
                <!-- <el-table
                  max-height="650"
                  :data="form.options"
                  :header-cell-style="headerrowClass"
                  :row-key="getRowKeys"
                  :border="true"
                >
                  <el-table-column
                    prop="label"
                    label="选项名称"
                    min-width="25%"
                    class-name="blue-column"
                    label-class-name="label-column"
                  >
                    <template slot-scope="scope">
                      <hite-input
                        v-model="scope.row.label"
                        readonly="readonly"
                      ></hite-input>
                    </template>
                  </el-table-column>
                  <el-table-column
                    prop="value"
                    label="选项值"
                    min-width="25%"
                    label-class-name="label-column"
                  >
                    <template slot-scope="scope">
                      <hite-select
                        v-if="form.dataType == 'boolean'"
                        v-model="scope.row.value"
                        :options="boolean_options"
                        placeholder="false"
                      ></hite-select>
                      <hite-input
                        v-else
                        v-model="scope.row.value"
                        readonly="readonly"
                      ></hite-input>
                    </template>
                  </el-table-column>
                  <el-table-column
                    prop="description"
                    label="描述"
                    min-width="25%"
                    label-class-name="label-column"
                  >
                    <template slot-scope="scope">
                      <hite-input
                        v-model="scope.row.description"
                        readonly="readonly"
                      ></hite-input>
                    </template>
                  </el-table-column>
                </el-table> -->



              </main>
            </hite-collapse-item>
          </hite-collapse>
        </hite-form>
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
  color: #1890ff;
}

//按钮部分
.button-before {
  z-index: 999;
  position: relative;
  width: 56px;
  height: 32px;
  background: #147bf4;
  border-radius: 4px 4px 4px 4px;
  opacity: 1;
  border: 1px solid #1890ff;
}

.button-before:focus {
  z-index: 999;
  position: relative;
  width: 56px;
  height: 32px;
  background: #18afff;
  border-radius: 4px 4px 4px 4px;
  opacity: 1;
}

.button-before:hover {
  z-index: 999;
  position: relative;
  width: 56px;
  height: 32px;
  background: #18afff;
  border-radius: 4px 4px 4px 4px;
  opacity: 1;
}

.fonts-add {
  width: 24px;
  height: 18px;
  font-size: 12px;
  font-family: PingFang SC-Regular, PingFang SC;
  font-weight: 400;
  color: #ffffff;
  line-height: 18px;
}
</style>