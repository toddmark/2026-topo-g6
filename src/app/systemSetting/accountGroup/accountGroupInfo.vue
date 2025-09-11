<template>
  <div class="container accountGroupInfo-container">
    <div class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button @click="accountGroupBack">返回</hite-button>
        <hite-button
          permission="sso:group:edit"
          @click="accountGroupEdit"
          >编辑</hite-button
        >
        <hite-button
          permission="sso:group:add"
          @click="accountGroupAdd"
          >新增</hite-button
        >
      </div>
      <div class="main-content">
        <hite-collapse>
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
                        :rows="3"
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
                  <div class="main-table-container">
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
                <hite-form-item label="角色" style="margin-top: 22px">
                  <div class="main-table-container">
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
  </div>
</template>

<script src="./accountGroupInfo.js">
</script>

<style lang="scss">
.accountGroupInfo-container {

}
</style>
