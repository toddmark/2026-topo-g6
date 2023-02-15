<template>
  <div class="container account-container">
    <div class="main-collapse-wrapper">
      <div class="handle-box">
        <hite-button class="button-before" @click="roleBack()">
          <span class="fonts-add"> 返回 </span>
        </hite-button>
        <hite-button class="button-before" style="width: 68px">
          <span class="fonts-add"> 上一条 </span>
        </hite-button>
        <hite-button class="button-before" style="width: 68px">
          <span class="fonts-add"> 下一条 </span>
        </hite-button>
        <hite-button class="button-before" @click="saveRole()">
          <span class="fonts-add"> 保存 </span>
        </hite-button>
        <hite-button class="button-before" @click="roleAdd()">
          <span class="fonts-add"> 新增 </span>
        </hite-button>
      </div>

      <div class="main-content">
        <hite-collapse v-model="activeName1">
          <hite-collapse-item title="基本信息" name="1">
            <main class="content">
              <hite-form
                ref="form"
                :model="form"
                label-width="100px"
                :rules="rules"
              >
                <el-row>
                  <el-col :span="12">
                    <hite-form-item label="角色标识" prop="name">
                      <hite-input
                        v-model="form.name"
                        placeholder=""
                        readonly="readonly"
                      />
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item label="标记">
                      <hite-select
                        v-model="form.flag"
                        :enum="'system_flag'"
                        :disabled="true"
                      ></hite-select>
                    </hite-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="12">
                    <hite-form-item label="角色名称" prop="label">
                      <hite-input v-model="form.label" placeholder="" />
                    </hite-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="24">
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
                  </el-col>
                </el-row>
              </hite-form>
            </main>
          </hite-collapse-item>

          <hite-collapse-item title="账户信息" name="2">
            <main class="content">
              <div class="handle-box">
                <hite-button
                  class="button-before"
                  @click="dialogTableVisible = true"
                >
                  <span class="fonts-add"> 选择 </span>
                </hite-button>
                <!-- chooseRoleAll -->
                <hite-button class="button-before" @click="accountDelAll()">
                  <span class="fonts-add"> 删除 </span>
                </hite-button>
              </div>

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
        </hite-collapse>
      </div>
    </div>
    <!-- 显示全部account的表格 -->
    <hite-dialog
      append-to-body
      destroy-on-close
      title="账户表"
      :visible.sync="dialogTableVisible"
      @close="dialogTableVisible = false"
      width="90%"
      height="80%"
    >
      <hite-main-table
        ref="tableAll"
        v-model="tableConfigAll"
        :page="pageAll"
        @load="loadPageAll"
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

      <div class="handle-box">
        <hite-button class="button-before" @click="chooseAccountAll()">
          <span class="fonts-add"> 提交 </span>
        </hite-button>

        <hite-button class="button-before" @click="dialogTableVisible = false">
          <span class="fonts-add"> 取消 </span>
        </hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script src="./roleEdit.js">
</script>

<style lang="scss">
@import "@/app/systemSetting/account/account.scss";
//分页部分
.pagination {
  display: flex;
  justify-content: flex-end;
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
//按钮字体部分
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