<template>
  <div class="container accountInfo-container">
    <div class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button type="primary" @click="accountBack">返回</hite-button>
        <hite-button type="primary">上一条</hite-button>
        <hite-button type="primary">下一条</hite-button>
        <hite-button type="primary" @click="accountEdit">编辑</hite-button>
        <hite-button type="primary" @click="accountAdd">新增</hite-button>
      </div>
      <div class="main-content">
        <hite-collapse v-model="activeName1">
          <hite-form ref="form" :model="form" label-width="100px">
            <hite-collapse-item title="基本信息" name="1">
              <main class="content">
                <!-- 每行24分栏 -->
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="账户" prop="name">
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
                        placeholder=""
                      ></hite-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="手机号" prop="mobile">
                      <hite-input
                        v-model="form.mobile"
                        placeholder=""
                        maxlength="11"
                        name="mobile"
                        type="text"
                        readonly="readonly"
                      />
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="状态" prop="status">
                      <hite-select
                        v-model="form.status"
                        :enum="'account_status'"
                        :disabled="true"
                        placeholder=""
                      ></hite-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="人员" prop="userName">
                      <hite-input
                        v-model="form.userName"
                        readonly="readonly"
                        placeholder=""
                      >
                        <svg-icon
                          icon-class="select"
                          style="width: 16px; height: 16px"
                          class-name="icon-search"
                        />
                      </hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="微信">
                      <a style="color: #39adff" v-show="false === weiXin"
                        >未绑定</a
                      >
                      <a style="color: #39adff" v-show="true === weiXin"
                        >已绑定</a
                      >
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="邮箱" prop="email">
                      <hite-input
                        v-model="form.email"
                        placeholder=""
                        readonly="readonly"
                      />
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="钉钉">
                      <a style="color: #39adff" v-show="false === dingDing"
                        >未绑定</a
                      >
                      <a style="color: #39adff" v-show="true === dingDing"
                        >已绑定</a
                      >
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

            <hite-collapse-item title="角色信息" name="2">
              <main class="content">
                <hite-form-item label="角色">
                  <hite-static-table
                    ref="tableSelected"
                    :value="
                      tableRoleSelected.slice(
                        (currentPageSelected - 1) * pageSizeSelected,
                        currentPageSelected * pageSizeSelected
                      )
                    "
                    :config="tableConfigSelected"
                  >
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
          </hite-form>
        </hite-collapse>
      </div>
    </div>
  </div>
</template>

<script src="./accountInfo.js">
</script>

<style lang="scss">
.accountInfo-container {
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