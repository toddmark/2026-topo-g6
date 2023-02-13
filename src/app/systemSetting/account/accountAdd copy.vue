<template>
  <div class="container account-container">
    <div class="main-collapse-wrapper">
      <div class="handle-box">
        <hite-button class="button-before" @click="accountBack()">
          <span class="fonts-add"> 返回 </span>
        </hite-button>
        <hite-button class="button-before" style="width: 68px">
          <span class="fonts-add"> 上一条 </span>
        </hite-button>
        <hite-button class="button-before" style="width: 68px">
          <span class="fonts-add"> 下一条 </span>
        </hite-button>
        <hite-button class="button-before" @click="saveAccount()">
          <span class="fonts-add"> 保存 </span>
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
                <!-- 每行24分栏 -->
                <el-row>
                  <el-col :span="12">
                    <hite-form-item label="账户" prop="name">
                      <hite-input v-model="form.account" placeholder="请输入" />
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item label="标记">
                      <hite-select
                        :disabled="true"
                        placeholder="自定义"
                      ></hite-select>
                    </hite-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="12">
                    <hite-form-item label="手机号" prop="mobile">
                      <hite-input
                        v-model.number="form.mobile"
                        placeholder="请输入"
                        maxlength="11"
                        name="mobile"
                        type="text"
                      />
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item label="状态" prop="status">
                      <hite-input placeholder="正常" :disabled="true" />
                    </hite-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="12">
                    <hite-form-item label="人员">
                      <el-select
                        ref="searchSelect"
                        v-model="form.AssociatedPersonnel"
                      >
                      <el-option label="张三1" value="1"></el-option>
                    </el-select>
                      <!-- 人员<hite-input v-model="form.AssociatedPersonnel">
                        <a @click="queryPersonnel()" slot="suffix">
                          <svg-icon
                            icon-class="account-person"
                            style="width: 16px; height: 16px"
                            class-name="account-person"
                          />
                        </a>
                      </hite-input> -->
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item label="微信">
                      <a
                        @click="(dialogQRCodeVisible = true), (weiXin = true)"
                        style="color: #39adff"
                        v-show="false === weiXin"
                        >绑定</a
                      >
                      <a
                        @click="weiXin = false"
                        style="color: #39adff"
                        v-show="true === weiXin"
                        >解绑</a
                      >
                    </hite-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="12">
                    <hite-form-item label="邮箱" prop="email">
                      <hite-input v-model="form.email" placeholder="请输入" />
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item label="钉钉">
                      <a
                        @click="(dialogQRCodeVisible = true), (dingDing = true)"
                        style="color: #39adff"
                        v-show="false === dingDing"
                        >绑定</a
                      >
                      <a
                        @click="dingDing = false"
                        style="color: #39adff"
                        v-show="true === dingDing"
                        >解绑</a
                      >
                    </hite-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="24">
                    <hite-form-item label="描述" prop="description">
                      <hite-input
                        v-model="form.description"
                        type="textarea"
                        placeholder="请输入"
                        maxlength="255"
                      />
                      <!-- show-word-limit -->
                    </hite-form-item>
                  </el-col>
                </el-row>
                <!-- <div>
                <span>绑定微信/钉钉</span>
                <hite-tooltip content="微信" placement="top">
                  <hite-button
                    @click="dialogQRCodeVisible = true" 
                    type="text"                  
                  >
                <svg-icon
                      icon-class="account-del"
                      style="width: 16px; height: 16px"
                      class-name="account-del"
                />
                  </hite-button>
                </hite-tooltip>
                <hite-tooltip content="钉钉" placement="top">
                  <hite-button
                    @click="dialogQRCodeVisible = true"  
                    type="text"                
                  >
                <svg-icon
                      icon-class="account-del"
                      style="width: 16px; height: 16px"
                      class-name="account-del"
                />
                  </hite-button>
                </hite-tooltip>
              </div> -->
              </hite-form>
            </main>
          </hite-collapse-item>
          <hite-collapse-item title="角色信息" name="2">
            <main class="content">
              <div class="handle-box">
                <hite-button
                  class="button-before"
                  @click="dialogTableVisible = true"
                >
                  <span class="fonts-add"> 选择 </span>
                </hite-button>
                <hite-button class="button-before" @click="roleDelAll()">
                  <span class="fonts-add"> 删除 </span>
                </hite-button>
              </div>

              <div class="account-table">
                <el-table
                  ref="multipleTableSelected"
                  max-height="450"
                  :data="
                    tableDataRoleSelected.slice(
                      (currentPageSelected - 1) * pageSizeSelected,
                      currentPageSelected * pageSizeSelected
                    )
                  "
                  @selection-change="handleSelectionChangeSelected"
                  :row-key="getRowKeys"
                  :border="true"
                  :default-sort="{ prop: 'updatedTime', order: 'descending' }"
                >
                  <!-- 宽1632px -->
                  <el-table-column
                    key="1"
                    type="selection"
                    min-width="5%"
                    :reserve-selection="true"
                    align="center"
                  >
                  </el-table-column>
                  <!-- :class-name="table_accountperson" -->
                  <el-table-column
                    prop="role"
                    label="角色"
                    min-width="25%"
                    class-name="blue-column"
                    label-class-name="label-column"
                  >
                    <template slot-scope="scope">
                      <a @click="roleInfo(scope.row)">{{ scope.row.role }}</a>
                    </template>
                  </el-table-column>
                  <el-table-column
                    prop="description"
                    label="描述"
                    min-width="25%"
                    class-name="white-column"
                    label-class-name="label-column"
                  >
                  </el-table-column>
                  <el-table-column
                    prop="flag"
                    label="标记"
                    sortable
                    min-width="10%"
                    class-name="white-column"
                    label-class-name="label-column"
                  >
                    <template slot-scope="scope">
                      <hite-enum
                        :value="scope.row.flag"
                        :enum="'system_flag'"
                      ></hite-enum>
                    </template>
                  </el-table-column>
                  <el-table-column
                    prop="updatedTime"
                    label="更新时间"
                    min-width="25%"
                    class-name="white-column"
                    label-class-name="label-column"
                    sortable
                  >
                  </el-table-column>
                  <el-table-column
                    label="操作"
                    min-width="10%"
                    label-class-name="label-column"
                  >
                    <!-- <template slot-scope="scope">相当于一个插槽 -->

                    <template slot-scope="scope">
                      <hite-tooltip content="删除" placement="top">
                        <hite-button @click="roleDel(scope.row)" type="text">
                          <svg-icon
                            icon-class="account-del"
                            style="width: 16px; height: 16px"
                            class-name="account-del"
                          />
                        </hite-button>
                      </hite-tooltip>
                    </template>
                  </el-table-column>
                  <template slot="empty">
                    <svg-icon
                      icon-class="noData"
                      style="
                        margin: 0%;
                        height: 100%;
                        width: 100%;
                        padding-top: 14px;
                      "
                      class-name="noData"
                    />
                    <span class="fonts-add">暂无数据</span>
                  </template>
                </el-table>
              </div>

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
        </hite-collapse>
      </div>
    </div>

    <!-- append-to-body取消遮罩 -->
    <!-- 显示全部role的表格 -->
    <hite-dialog
      destroy-on-close 
      title="角色表"
      :visible.sync="dialogTableVisible"
      width="90%"
      height="80%"
      @close="dialogTableVisible = false"
    >
      <el-table
        ref="multipleTableAll"
        max-height="650"
        :data="tableData"
        @selection-change="handleSelectionChangeAll"
        :row-key="getRowKeys"
        :border="true"
        :default-sort="{ prop: 'updatedTime', order: 'descending' }"
      >
        <!-- 宽1632px -->
        <el-table-column
          key="2"
          type="selection"
          min-width="5%"
          :reserve-selection="true"
          align="center"
        >
        </el-table-column>
        <!-- :class-name="table_accountperson" -->
        <el-table-column
          prop="role"
          label="角色"
          min-width="25%"
          class-name="blue-column"
          label-class-name="label-column"
        >
          <template slot-scope="scope">
            <a @click="roleInfo(scope.row)">{{ scope.row.role }}</a>
          </template>
        </el-table-column>
        <el-table-column
          prop="description"
          label="描述"
          min-width="25%"
          class-name="white-column"
          label-class-name="label-column"
        >
        </el-table-column>
        <el-table-column
          prop="flag"
          label="标记"
          sortable
          min-width="20%"
          class-name="white-column"
          label-class-name="label-column"
        >
          <template slot-scope="scope">
            <hite-enum
              :value="scope.row.flag"
              :enum="'system_flag'"
            ></hite-enum>
          </template>
        </el-table-column>
        <el-table-column
          prop="updatedTime"
          label="更新时间"
          min-width="25%"
          class-name="white-column"
          label-class-name="label-column"
          sortable
        >
        </el-table-column>
        <template slot="empty">
          <svg-icon
            icon-class="noData"
            style="margin: 0%; height: 100%; width: 100%; padding-top: 14px"
            class-name="noData"
          />
          <span class="fonts-add">暂无数据</span>
        </template>
      </el-table>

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
        <hite-button class="button-before" @click="chooseRoleAll()">
          <span class="fonts-add"> 提交 </span>
        </hite-button>

        <hite-button class="button-before" @click="dialogTableVisible = false">
          <span class="fonts-add"> 取消 </span>
        </hite-button>
      </div>
    </hite-dialog>









    <hite-dialog destroy-on-close title="扫码绑定账号" :visible.sync="dialogQRCodeVisible" @close="dialogQRCodeVisible = false">
      <img src="@/icons/img/海得二维码(cwt测试用).png" />
    </hite-dialog>
  </div>
</template>

<script src="./accountAdd.js">
</script>

<style lang="scss">
@import "@/app/systemSetting/account/account.scss";
</style>