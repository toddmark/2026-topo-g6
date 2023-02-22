<template>
  <div class="container roleInfo-container">
    <div class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button type="primary" @click="roleBack">返回</hite-button>
        <hite-button type="primary">上一条</hite-button>
        <hite-button type="primary">下一条</hite-button>
        <hite-button type="primary" @click="roleEdit">编辑</hite-button>
        <hite-button type="primary" @click="roleAdd">新增</hite-button>
      </div>
      <div class="main-content">
        <hite-collapse v-model="activeName1">
          <hite-form
            ref="form"
            :model="form"
            label-width="100px"
            :rules="rules"
          >
            <hite-collapse-item title="基本信息" name="1">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="角色标识" prop="name">
                      <hite-input v-model="form.name" readonly="readonly" />
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="标记">
                      <hite-select
                        v-model="form.flag"
                        :enum="'system_flag'"
                        :disabled="true"
                      ></hite-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="角色名称" prop="label">
                      <hite-input v-model="form.label" readonly="readonly" />
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="24">
                    <hite-form-item label="描述" prop="description">
                      <hite-input
                        autosize
                        v-model="form.description"
                        type="textarea"
                        maxlength="255"
                        readonly="readonly"
                      />
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main>
            </hite-collapse-item>

            <hite-collapse-item title="账户信息" name="2">
              <main class="content">
                <hite-form-item label="账户">
                  <hite-static-table
                    ref="tableSelected"
                    :value="
                      tableAccountSelected.slice(
                        (currentPageSelected - 1) * pageSizeSelected,
                        currentPageSelected * pageSizeSelected
                      )
                    "
                    :config="tableConfigSelected"
                  >
                    <template slot-scope="scope" slot="row">
                      <div
                        :class="changeStatusColor(scope.row.status)"
                        style="
                          display: flex;
                          justify-content: left;
                          align-items: center;
                        "
                      >
                        <i
                          class="dotClass"
                          v-show="scope.row.status == '0'"
                          style="
                            background-color: #59e443;
                            width: 10px;
                            height: 10px;
                            border-radius: 50%;
                            margin-right: 5px;
                          "
                        ></i>
                        <i
                          class="dotClass"
                          v-show="scope.row.status == '1'"
                          style="
                            background-color: #e46043;
                            width: 10px;
                            height: 10px;
                            border-radius: 50%;
                            margin-right: 5px;
                          "
                        ></i>
                        <hite-enum
                          :value="scope.row.status"
                          :enum="'account_status'"
                        ></hite-enum>
                      </div>
                    </template>
                  </hite-static-table>
                </hite-form-item>
                <div class="pagination">
                  <el-pagination
                    @size-change="handleSizeChangeSelected"
                    @current-change="handleCurrentChangeSelected"
                    :current-page="currentPageSelected"
                    :page-sizes="pageSizesSelected"
                    :page-size="pageSizeSelected"
                    layout="total, sizes, prev, pager, next, jumper"
                    :total="totalCountSelected"
                    popper-class="select_bottom"
                  >
                  </el-pagination>
                </div>
              </main>
            </hite-collapse-item>
            <hite-collapse-item title="权限信息" name="3"> </hite-collapse-item>
          </hite-form>
        </hite-collapse>
      </div>
    </div>
  </div>
</template>

<script src="./roleInfo.js">
</script>

<style lang="scss">
.roleInfo-container {
  .el-table .el-table__body td .cell:empty::after,
  .el-table .el-table__body td .cell > span:empty::after,
  .el-table .el-table__body td .cell .approval:empty::after,
  .el-table .el-table__body td .cell div:empty::after,
  .el-table .el-table__body td .cell .line-limit-length:empty::after {
    content: "--";
  }

  .btns-wrapper {
    margin-bottom: 12px;
  }
  .pagination {
    margin-left: 24px;
    margin-right: 24px;
    display: flex;
    justify-content: flex-end;
  }
}
</style>