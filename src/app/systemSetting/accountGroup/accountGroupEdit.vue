<template>
  <div class="container account-container">
    <div class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button type="primary" @click="accountGroupBack">返回</hite-button>
        <hite-button type="primary">上一条</hite-button>
        <hite-button type="primary">下一条</hite-button>
        <hite-button type="primary" @click="saveAccountGroup">保存</hite-button>
        <hite-button type="primary" @click="accountGroupAdd">新增</hite-button>
      </div>
      <div class="main-content">
        <!-- 这里是账户组的新增的表单 -->
        <hite-collapse v-model="activeName1">
          <hite-collapse-item title="基本信息" name="1">
            <main class="content">
              <hite-form
                ref="form"
                :model="form"
                label-width="100px"
                :rules="rules"
              >
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="账户组" prop="name">
                      <hite-input v-model="form.name" placeholder="请输入" />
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
                        placeholder="请输入
                    "
                        v-model="form.description"
                        type="textarea"
                        maxlength="255"
                      />
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </hite-form>
            </main>
          </hite-collapse-item>

          <hite-collapse-item title="账户信息" name="2">
            <main class="content">
              <div class="btns-wrapper">
                <hite-button type="primary" @click="dialogAccountVisible = true"
                  >选择</hite-button
                >
                <hite-button type="primary" @click="accountDelAll"
                  >删除</hite-button
                >
              </div>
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
              <div class="btns-wrapper">
                <hite-button type="primary" @click="dialogRoleVisible = true"
                  >选择</hite-button
                >
                <hite-button type="primary" @click="roleDelAll"
                  >删除</hite-button
                >
              </div>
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
        </hite-collapse>
      </div>
    </div>

    <!-- 显示全部account的表格 -->
    <hite-dialog
      destroy-on-close
      append-to-body
      title="选择账户"
      :visible.sync="dialogAccountVisible"
      @close="dialogAccountVisible = false"
      width="90%"
      height="80%"
    >
      <hite-main-table
        ref="tableAccountAll"
        v-model="tableConfigAccountAll"
        :page="pageAccountAll"
        @load="loadPageAccountAll"
      >
        <template slot-scope="scope" slot="row">
          <div
            :class="changeStatusColor(scope.row.status)"
            style="display: flex; justify-content: left; align-items: center"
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
      </hite-main-table>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="dialogAccountVisible = false">取消</hite-button>
        <hite-button type="primary" @click="chooseAccountAll">确定</hite-button>
      </div>
    </hite-dialog>

    <!-- 显示全部role的表格 -->
    <hite-dialog
      destroy-on-close
      append-to-body
      title="选择角色"
      :visible.sync="dialogRoleVisible"
      @close="dialogRoleVisible = false"
      width="90%"
      height="80%"
    >
      <hite-main-table
        ref="tableRoleAll"
        v-model="tableConfigRoleAll"
        :page="pageRoleAll"
        @load="loadPageRoleAll"
      >
      </hite-main-table>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="dialogRoleVisible = false">取消</hite-button>
        <hite-button type="primary" @click="chooseRoleAll">确定</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script src="./accountGroupEdit.js">
</script>

<style lang="scss">
@import "@/app/systemSetting/account/account.scss";
</style>