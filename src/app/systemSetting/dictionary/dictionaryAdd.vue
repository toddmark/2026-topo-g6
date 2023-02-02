<template>
  <div class="container dictionaryAdd-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button type="primary" @click="goback">返回</hite-button>
        <hite-button type="primary" @click="save">保存</hite-button>
      </div>
      <section class="main-content">
        <el-form
          :model="form"
          :rules="rules"
          label-position="right"
          label-width="120px"
          ref="form"
          class="content-form"
        >
          <el-collapse v-model="activeNames">
            <el-collapse-item title="基本信息" name="1">
              <main class="content">
                <el-row>
                  <el-col :span="12">
                    <el-form-item label="字典标识" prop="name">
                      <el-input
                        v-model="form.name"
                        placeholder="请输入"
                      ></el-input>
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="标记">
                      <!-- <el-input placeholder="自定义" disabled></el-input> -->
                      <hite-select
                        v-model="form.flag"
                        :options="flag_options"
                        :disabled="true"
                        placeholder="自定义"
                      ></hite-select>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="12">
                    <el-form-item label="字典名称" prop="label">
                      <el-input
                        v-model="form.label"
                        placeholder="请输入"
                      ></el-input>
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="数据类型" prop="dataType">
                      <!-- <el-input v-model="form.dataType"></el-input> -->
                      <hite-select
                        v-model="form.dataType"
                        :options="dataType_options"
                      ></hite-select>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row> </el-row>
                <el-row>
                  <el-col>
                    <el-form-item label="描述" prop="description">
                      <el-input
                        v-model="form.description"
                        type="textarea"
                        autosize
                        placeholder="请输入
                        "
                      ></el-input>
                    </el-form-item>
                  </el-col>
                </el-row>
              </main>
            </el-collapse-item>
            <el-collapse-item title="选项信息" name="2">
              <main class="content">
                <div class="btns-wrapper">
                  <hite-button type="primary" @click="createOption"
                    >新增</hite-button
                  >
                </div>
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
                    min-width="25%"
                    class-name="blue-column"
                    label-class-name="label-column"
                  >
                    <template slot-scope="scope">
                      <el-input
                        v-model="scope.row.label"
                        placeholder="请输入"
                      ></el-input>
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
                      <el-input
                        v-else
                        v-model="scope.row.value"
                        placeholder="请输入"
                      ></el-input>
                    </template>
                  </el-table-column>
                  <el-table-column
                    prop="description"
                    label="描述"
                    min-width="25%"
                    label-class-name="label-column"
                  >
                    <template slot-scope="scope">
                      <el-input
                        v-model="scope.row.description"
                        placeholder="请输入"
                      ></el-input>
                      <!-- <el-input
                        v-if="scope.row.description != null"
                        v-model="scope.row.description"
                        placeholder="请输入"
                      ></el-input>
                      <el-input
                        v-else
                        :value="''"
                        placeholder="请输入"
                      ></el-input> -->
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
                  </el-table-column> -->
                  <!-- <el-table-column
                    prop="updatedTime"
                    label="更新时间"
                    width="183"
                    min-width="50"
                    label-class-name="label-column"
                  >
                  </el-table-column> -->
                  <el-table-column
                    label="操作"
                    min-width="25%"
                    label-class-name="label-column"
                  >
                    <template slot-scope="scope">
                      <el-tooltip content="删除" placement="top">
                        <el-button
                          @click="delOption(scope.$index, scope.row)"
                          type="text"
                        >
                          <!-- <svg-icon
                            v-if="scope.row.optionType == '1'"
                            icon-class="account-deltrans"
                            style="width: 16px; height: 16px"
                            class-name="account-deltrans"
                          /> -->
                          <svg-icon
                            icon-class="account-del"
                            style="width: 16px; height: 16px"
                            class-name="account-del"
                          />
                        </el-button>
                      </el-tooltip>
                      <el-tooltip content="置顶" placement="top">
                        <a @click="toTop(scope.$index, scope.row)">
                          <i
                            class="el-icon-download"
                            :style="
                              scope.$index == 0
                                ? 'color: #a19a9a'
                                : 'color: #fff'
                            "
                            style="
                              transform: rotate(180deg);
                              width: 16px;
                              height: 16px;
                            "
                          ></i>
                        </a>
                      </el-tooltip>
                      <el-tooltip content="上移" placement="top">
                        <a @click="moveUp(scope.$index, scope.row)">
                          <i
                            class="el-icon-top"
                            :style="
                              scope.$index == 0
                                ? 'color: #a19a9a'
                                : 'color: #fff'
                            "
                            style="width: 16px; height: 16px"
                          ></i>
                        </a>
                      </el-tooltip>
                      <el-tooltip content="下移" placement="top">
                        <a @click="moveDown(scope.$index, scope.row)">
                          <i
                            class="el-icon-bottom"
                            :style="
                              scope.$index == form.options.length - 1
                                ? 'color: #a19a9a'
                                : 'color: #fff'
                            "
                            style="width: 16px; height: 16px"
                          ></i>
                        </a>
                      </el-tooltip>
                      <el-tooltip content="置底" placement="top">
                        <a @click="toBottom(scope.$index, scope.row)">
                          <i
                            class="el-icon-download"
                            :style="
                              scope.$index == form.options.length - 1
                                ? 'color: #a19a9a'
                                : 'color: #fff'
                            "
                            style="width: 16px; height: 16px"
                          ></i>
                        </a>
                      </el-tooltip>
                    </template>
                  </el-table-column>
                </el-table>
              </main>
            </el-collapse-item>
          </el-collapse>
        </el-form>
      </section>
    </section>
  </div>
</template>

<script src="./dictionaryAdd.js">
</script>

<style lang="scss" scoped>
.dictionaryAdd-container {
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