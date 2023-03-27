<template>
  <div class="container dictionaryDetail-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button type="primary" @click="goback">返回</hite-button>
        <hite-permission-button type="primary" permission="sso:dictionary:edit" @click="goEdit">编辑</hite-permission-button>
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
                        :rows="3"
                        readonly="readonly"
                      ></hite-input>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main>
            </hite-collapse-item>
            <hite-collapse-item title="选项信息" name="2">
              <main class="content">
                <hite-form-item label="选项">
                  <hite-static-table
                    ref="table"
                    :readonly="true"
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
                          :readonly="true"
                        ></hite-select>
                        <hite-input
                          v-else
                          v-model="scope.row.value"
                          placeholder=""
                          :readonly="true"
                        ></hite-input>
                      </div>
                    </template>
                  </hite-static-table>
                </hite-form-item>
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