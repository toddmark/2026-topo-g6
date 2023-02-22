<template>
  <div class="container accountGroupInfo-container">
    <div class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button type="primary" @click="accountGroupBack">返回</hite-button>
        <hite-button type="primary">上一条</hite-button>
        <hite-button type="primary">下一条</hite-button>
        <hite-button type="primary" @click="accountGroupEdit">编辑</hite-button>
        <hite-button type="primary" @click="accountGroupAdd">新增</hite-button>
      </div>
      <div class="main-content">
        <!-- 这里是账户组的新增的表单 -->
        <hite-collapse v-model="activeName1">
          <hite-form ref="form" :model="form" label-width="100px">
            <hite-collapse-item title="基本信息" name="1">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="账户组" prop="name">
                      <hite-input
                        v-model="form.name"
                        placeholder=""
                        readonly="readonly"
                      />
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="标记">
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
                  <hite-col :span="24">
                    <hite-form-item label="描述" prop="description">
                      <hite-input
                        autosize
                        placeholder=""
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
                    ref="tableAccountSelected"
                    :value="
                      tableAccountSelected.slice(
                        (currentPageAccount - 1) * pageSizeAccount,
                        currentPageAccount * pageSizeAccount
                      )
                    "
                    :config="tableConfigAccountSelected"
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
                    @size-change="handleSizeChangeAccountSelected"
                    @current-change="handleCurrentChangeAccountSelected"
                    :current-page="currentPageAccount"
                    :page-sizes="pageSizesAccount"
                    :page-size="pageSizeAccount"
                    layout="total, sizes, prev, pager, next, jumper"
                    :total="totalCountAccount"
                    popper-class="select_bottom"
                  >
                  </el-pagination>
                </div>

                <!-- 这里是role的表单 -->
                <hite-form-item label="角色" style="margin-top: 20px">
                  <hite-static-table
                    ref="tableRoleSelected"
                    :value="
                      tableRoleSelected.slice(
                        (currentPageRole - 1) * pageSizeRole,
                        currentPageRole * pageSizeRole
                      )
                    "
                    :config="tableConfigRoleSelected"
                  >
                  </hite-static-table>
                </hite-form-item>

                <div class="pagination">
                  <el-pagination
                    @size-change="handleSizeChangeRoleSelected"
                    @current-change="handleCurrentChangeRoleSelected"
                    :current-page="currentPageRole"
                    :page-sizes="pageSizesRole"
                    :page-size="pageSizeRole"
                    layout="total, sizes, prev, pager, next, jumper"
                    :total="totalCountRole"
                    popper-class="select_bottom"
                  >
                  </el-pagination>
                </div>
              </main>
            </hite-collapse-item>
          </hite-form>
        </hite-collapse>
      </div>
    </div>
  </div>
</template>

<script src="./accountGroupInfo.js">
</script>

<style lang="scss">
.accountGroupInfo-container {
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