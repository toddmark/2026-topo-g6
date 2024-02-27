<template>
  <div class="container accountGroupEdit-container">
    <div class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button @click="accountGroupBack">返回</hite-button>
        <hite-button @click="saveAccountGroup" :disabled="!unsave">保存</hite-button>
        <hite-button
          permission="sso:group:add"
          @click="accountGroupAdd"
          >新增</hite-button
        >
      </div>
      <div class="main-content">
        <hite-collapse>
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
                    <hite-form-item label="账户组" prop="name">
                      <hite-input
                        v-model="form.name"
                        maxlength="20"
                        placeholder="请输入"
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
                        :rows="3"
                        placeholder="请输入
                    "
                        v-model="form.description"
                        type="textarea"
                        maxlength="255"
                      />
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main>
            </hite-collapse-item>

            <hite-collapse-item title="账户信息" name="2">
              <div v-show="showAccountWarning" class="validate-account-warning">
                <div class="validate-account-warning-text">
                  <i class="el-icon-info"></i>
                  <div class="validate-account-warning-word">保存时需确保账户、角色中至少有一条选中的信息</div>
                </div>
              </div>
              <main class="content">
                <hite-form-item label="账户" prop="account">
                  <div class="main-table-container">
                    <div class="a-wrapper">
                      <a
                        @click="dialogAccountVisible = true"
                        style="margin-left: 12px; color: #39adff"
                      >
                        <span style="margin-left: 4px">选择</span></a
                      ><a
                        @click="accountDelAll"
                        style="margin-left: 6px; color: #39adff"
                      >
                        <span style="margin-left: 4px">删除</span></a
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
                          <hite-enum
                            :value="scope.row.status"
                            :enum="'sso_account_status'"
                          ></hite-enum>
                        </div>
                      </template>
                    </hite-static-table>
                    <div class="pagination" v-show="tableAccountSelected.length / pageSizeAccount > 1">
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
                  </div>
                </hite-form-item>
                <hite-form-item
                  label="角色"
                  prop="role"
                  style="margin-top: 20px"
                >
                  <div class="main-table-container">
                    <div class="a-wrapper">
                      <a
                        @click="dialogRoleVisible = true"
                        style="margin-left: 12px; color: #39adff"
                      >
                        <span style="margin-left: 4px">选择</span></a
                      ><a
                        @click="roleDelAll"
                        style="margin-left: 6px; color: #39adff"
                      >
                        <span style="margin-left: 4px">删除</span></a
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
                    <div class="pagination" v-show="tableRoleSelected.length / pageSizeRole > 1">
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
                  </div>
                </hite-form-item>
              </main>
            </hite-collapse-item>
          </hite-form>
        </hite-collapse>
      </div>
    </div>

    <hite-dialog
      destroy-on-close
      title="账户"
      :visible.sync="dialogAccountVisible"
      @close="dialogAccountVisible = false"
      height="80%"
    >
      <div class="dialog-wrapper">
        <div class="dialog-table">
          <hite-main-table
            v-if="dialogAccountVisible"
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
                <hite-enum
                  :value="scope.row.status"
                  :enum="'sso_account_status'"
                ></hite-enum>
              </div>
            </template>
          </hite-main-table>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="dialogAccountVisible = false">取消</hite-button>
        <hite-button @click="chooseAccountAll">确定</hite-button>
      </div>
    </hite-dialog>

    <hite-dialog
      destroy-on-close
      title="角色"
      :visible.sync="dialogRoleVisible"
      @close="dialogRoleVisible = false"
      height="80%"
    >
      <div class="dialog-wrapper">
        <div class="dialog-table">
          <hite-main-table
            v-if="dialogRoleVisible"
            ref="tableRoleAll"
            v-model="tableConfigRoleAll"
            :page="pageRoleAll"
            @load="loadPageRoleAll"
          >
          </hite-main-table>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="dialogRoleVisible = false">取消</hite-button>
        <hite-button @click="chooseRoleAll">确定</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script src="./accountGroupEdit.js">
</script>

<style lang="scss">
.accountGroupEdit-container {

}

.validate-account-warning {
  margin: 24px 80px 0 120px;
  padding: 13px 17px;
  background: rgba(20,137,244,0.4);
  border-radius: 4px;
  opacity: 1;
  .validate-account-warning-text {
    font-size: 0;
    font-weight: 400;
    color: var(--basic-font-color);
    line-height: 22px;
    .el-icon-info {
      color: #39ADFF;
      font-size: 14px;
      margin-top: 4px;
      margin-right: 9px;
      float: left;
    }
    .validate-account-warning-word {
      font-size: 14px;
    }
  }
}
</style>
