<template>
  <div class="container account-container">
    <div class="main-collapse-wrapper">
      <div class="handle-box">
        <hite-button class="button-before" @click="accountGroupBack()">
          <span class="fonts-add"> 返回 </span>
        </hite-button>
        <hite-button class="button-before" style="width: 68px">
          <span class="fonts-add"> 上一条 </span>
        </hite-button>
        <hite-button class="button-before" style="width: 68px">
          <span class="fonts-add"> 下一条 </span>
        </hite-button>
        <hite-button class="button-before" @click="saveAccountGroup()">
          <span class="fonts-add"> 保存 </span>
        </hite-button>
        <hite-button class="button-before" @click="accountGroupAdd()">
          <span class="fonts-add"> 新增 </span>
        </hite-button>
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
                <el-row>
                  <el-col :span="12">
                    <hite-form-item label="账户组名称" prop="name">
                      <hite-input v-model="form.name" placeholder="" />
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
                ref="tableAccountSelected"
                :value="tableAccountSelected"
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

              <!-- 这里是role的表单 -->
              <div class="handle-box">
                <hite-button
                  class="button-before"
                  @click="dialogTableVisible2 = true"
                >
                  <span class="fonts-add"> 选择 </span>
                </hite-button>
                <!-- chooseRoleAll -->
                <hite-button class="button-before" @click="roleDelAll()">
                  <span class="fonts-add"> 删除 </span>
                </hite-button>
              </div>

              <hite-static-table
                ref="tableRoleSelected"
                :value="tableRoleSelected"
                :config="tableConfigRoleSelected"
              >
              </hite-static-table>

              <div class="pagination">
                <el-pagination
                  @size-change="handleSizeChangeSelected2"
                  @current-change="handleCurrentChangeSelected2"
                  :current-page="currentPageSelected2"
                  :page-sizes="pageSizesSelected2"
                  :page-size="pageSizeSelected2"
                  layout="total, sizes, prev, pager, next, jumper"
                  :total="totalCountSelected2"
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
      title="账户表"
      :visible.sync="dialogTableVisible"
      @close="dialogTableVisible = false"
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

      <div class="pagination">
        <el-pagination
          @size-change="handleSizeChangeAll"
          @current-change="handleCurrentChangeAll"
          :current-page="currentPage"
          :page-sizes="pageSizesAll"
          :page-size="pageSize"
          layout="total, sizes, prev, pager, next, jumper"
          :total="totalCountAll"
          popper-class="select_bottom"
        >
        </el-pagination>
      </div>

      <div class="handle-box">
        <hite-button class="button-before" @click="chooseAccountAll()">
          <span class="fonts-add"> 提交 </span>
        </hite-button>

        <hite-button class="button-before" @click="dialogTableVisible = false">
          <span class="fonts-add"> 取消 </span>
        </hite-button>
      </div>
    </hite-dialog>

    <!-- 显示全部role的表格 -->
    <hite-dialog
      destroy-on-close
      append-to-body
      title="角色表"
      :visible.sync="dialogTableVisible2"
      @close="dialogTableVisible2 = false"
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

      <div class="pagination">
        <el-pagination
          @size-change="handleSizeChangeAll2"
          @current-change="handleCurrentChangeAll2"
          :current-page="currentPage2"
          :page-sizes="pageSizesAll2"
          :page-size="pageSize2"
          layout="total, sizes, prev, pager, next, jumper"
          :total="totalCountAll2"
          popper-class="select_bottom"
        >
        </el-pagination>
      </div>

      <div class="handle-box">
        <hite-button class="button-before" @click="chooseRoleAll()">
          <span class="fonts-add"> 提交 </span>
        </hite-button>

        <hite-button class="button-before" @click="dialogTableVisible2 = false">
          <span class="fonts-add"> 取消 </span>
        </hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script src="./accountGroupEdit.js">
</script>

<style lang="scss">
@import "@/app/systemSetting/account/account.scss";
</style>