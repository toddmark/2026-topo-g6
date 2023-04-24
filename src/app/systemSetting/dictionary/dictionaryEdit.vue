<template>
  <div class="container dictionaryEdit-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button type="primary" @click="goback">返回</hite-button>
        <hite-button type="primary" @click="save">保存</hite-button>
        <hite-permission-button type="primary" permission="sso:dictionary:add" @click="dictionaryAdd">新增</hite-permission-button>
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
                        maxlength="50"
                        placeholder="请输入"
                        :disabled="true"
                      ></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="标记">
                      <!-- <hite-input placeholder="自定义" disabled></hite-input> -->
                      <hite-select
                        v-model="form.flag"
                        :enum="'system_flag'"
                        :disabled="true"
                        placeholder="自定义"
                      ></hite-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="字典名称" prop="label">
                      <hite-input
                        v-model="form.label"
                        maxlength="20"
                        placeholder="请输入"
                      ></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="数据类型" prop="dataType">
                      <!-- <hite-input v-model="form.dataType"></hite-input> -->
                      <hite-select
                        v-model="form.dataType"
                        :options="dataType_options"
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
                        :rows="3"
                        placeholder="请输入
                        "
                        maxlength="255"
                      ></hite-input>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main>
            </hite-collapse-item>
            <hite-collapse-item title="选项信息" name="2">
              <main class="content">
                <hite-form-item label="选项" prop="options">
                  <div style="border: 1px solid #20242f">
                    <div class="a-wrapper">
                      <a
                        @click="createOption"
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
                      :value="form.options"
                      :config="tableConfig"
                    >
                      <template slot-scope="scope" slot="row">
                        <div>
                          <hite-select
                            v-if="form.dataType == 'boolean'"
                            v-model="scope.row.value"
                            :options="boolean_options"
                            placeholder="false"
                          ></hite-select>
                          <hite-input
                            v-else
                            v-model="scope.row.value"
                            placeholder=""
                          ></hite-input>
                        </div>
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
  </div>
</template>

<script src="./dictionaryEdit.js">
</script>

<style lang="scss" scoped>
.dictionaryEdit-container {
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