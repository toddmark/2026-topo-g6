<template>
  <div class="container account-container">
    <!-- <div class="test"> -->
    <!-- <div class ="accountMain"> -->
    <div class="main-wrapper">
      <div class="handle-box">
        <hite-button-group>
          <hite-button
            class="button-before"
            @click="handleQuery()"
            style="width: 90px"
          >
            <span class="fonts-add"> 模糊搜索 </span></hite-button
          >
          <hite-button
            class="button-before"
            @click="resetQuery()"
            style="width: 90px"
          >
            <span class="fonts-add"> 高级搜索 </span></hite-button
          >
        </hite-button-group>
        <hite-input
          placeholder="关键词搜索"
          v-model="search"
          style="width: 200px"
          @keyup.enter.native="handleQuery"
        >
        </hite-input>
        <hite-button class="button-before" @click="accountAdd()">
          <span class="fonts-add"> 新增 </span>
        </hite-button>
        <hite-button class="button-before" @click="accountDelAll()">
          <span class="fonts-add"> 删除 </span>
        </hite-button>
        <hite-button class="button-before">
          <span class="fonts-add"> 导入 </span>
        </hite-button>
        <hite-button class="button-before">
          <span class="fonts-add"> 导出 </span>
        </hite-button>

        <el-link class="link-shaixuan" :underline="false">
          <span class="link-font-shaixuan"> 高级筛选></span>
        </el-link>
      </div>

      <!-- 修改表头样式:header-cell-style -->
      <div class="main-content">
        <!-- :data="
          tableData.slice((currentPage - 1) * pageSize, currentPage * pageSize)
        " -->
        <!--前端分页要先获取全部数据，数据量太大 
        后端分页是页面中点击分页按钮（移动端是页面滚到底部），
        将页码（pageIndex）、每页数量（pageSize）等数据传给后端请求数据 -->
        <el-table
          ref="multipleTable"
          max-height="550"
          :data="tableData"
          @selection-change="handleSelectionChange"
          :row-key="getRowKeys"
          :border="true"
          :default-sort="{ prop: 'updatedTime', order: 'descending' }"
        >
          <el-table-column
            key="1"
            type="selection"
            min-width="5%"
            :reserve-selection="true"
            align="center"
          >
          </el-table-column>
          <el-table-column
            prop="accountName"
            label="账户"
            min-width="20%"
            class-name="blue-column"
            label-class-name="label-column"
          >
            <!-- 可能有问题 -->
            <template slot-scope="scope">
              <a @click="accountInfo(scope.row)">{{ scope.row.accountName }}</a>
            </template>
          </el-table-column>
          <el-table-column
            prop="mobile"
            label="手机号"
            min-width="20%"
            class-name="white-column"
            label-class-name="label-column"
          >
          </el-table-column>
          <!-- width="214" -->
          <el-table-column
            prop="personnel"
            label="人员"
            min-width="10%"
            class-name="blue-column"
            label-class-name="label-column"
          >
            <template slot-scope="scope" v-if="scope.row.personnel">
              <a @click="personnelInfo(scope.row)">{{ scope.row.personnel }}</a>
            </template>
          </el-table-column>
          <!-- <div class="green-column"> -->
          <el-table-column
            prop="status"
            label="状态"
            sortable
            min-width="10%"
            label-class-name="label-column"
            ><template slot-scope="scope">
              <!--原先的样式 <span :class="changeStatusColor(scope.row.状态)">{{
                scope.row.状态
              }}</span> -->

              <!-- <span style="font-size: 36px;width:10px;margin-right:10px;margin-bottom: 6px;" :class="changeStatusColor(scope.row.状态)"></span> -->
              <!-- <span style="font-size: 36px;padding-bottom: 6px;" :class="changeStatusColor(scope.row.状态)">•</span> -->
              <!-- <span :class="changeStatusColor(scope.row.状态)">      •    
              <i class="dotClass" style="float:left;background-color: green;width:10px;  height:10px;  border-radius: 50%;"></i>
</span>
              <span :class="changeStatusColor(scope.row.状态)">        
              {{scope.row.状态}}
              </span> -->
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
                  v-show="scope.row.status == '正常'"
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
                  v-show="scope.row.status == '异常'"
                  style="
                    background-color: #e46043;
                    width: 10px;
                    height: 10px;
                    border-radius: 50%;
                    margin-right: 5px;
                  "
                ></i>
                {{ scope.row.status }}
              </div>
            </template>
          </el-table-column>
          <el-table-column
            prop="flag"
            label="标记"
            min-width="5%"
            sortable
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
            min-width="20%"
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
              <hite-tooltip content="编辑" placement="top">
                <a @click="accountEdit(scope.row)">
                  <svg-icon
                    icon-class="account-edit"
                    style="width: 16px; height: 16px"
                    class-name="account-edit"
                  />
                </a>
              </hite-tooltip>
              <!-- @click="accountLock" -->
              <!-- :classname=accountLockStatus -->
              <!-- scope.row获取的是你的整行的值，可以是一个对象 -->
              <!-- scope.$index获取的是从0开始排列的索引值 -->

              <!-- tableData[scope.$index]才是分页能取到的 -->
              <!-- scope.row分页取不到对应的值 -->
              <hite-tooltip
                :content="accountLockContent(scope.row)"
                placement="top"
              >
                <a @click="accountLockorUnlock(scope.row)">
                  <svg-icon
                    :icon-class="iconClassChange(scope.row)"
                    style="width: 16px; height: 16px"
                  />
                </a>
              </hite-tooltip>
              <!-- @click="accountResetPasswd" -->
              <hite-tooltip content="重置密码" placement="top">
                <a @click="(dialogId = scope.row.id), (dialogVisible = true)">
                  <svg-icon
                    icon-class="account-resetpasswd"
                    style="width: 16px; height: 16px"
                    class-name="account-resetpasswd"
                  />
                </a>
              </hite-tooltip>
              <hite-tooltip content="删除" placement="top">
                <!-- 暂时还不会修改mock的数据的 -->
                <!-- <a @click="accountDel(scope.$index, scope.row)" > -->
                <!-- scope.$index就是该行的下标，scope.row就是该行的数据所有消息对象 -->
                <hite-button
                  @click="accountDel(scope.row)"
                  type="text"
                  :disabled="changeDisabled(scope.$index, scope.row)"
                >
                  <svg-icon
                    :icon-class="accountDelType(scope.row)"
                    style="width: 16px; height: 16px"
                    :class-name="accountDelType(scope.row)"
                  />
                  <!-- class-name="account-del" -->
                  <!-- icon-class="account-del" -->
                </hite-button>
              </hite-tooltip>
            </template>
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
      </div>

      <div class="pagination">
        <el-pagination
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :current-page="currentPage"
          :page-sizes="pageSizes"
          :page-size="pageSize"
          layout="total, sizes, prev, pager, next, jumper"
          :total="totalCount"
          popper-class="select_bottom"
        >
        </el-pagination>
      </div>

      <hite-dialog
        title="重置密码"
        :visible.sync="dialogVisible"
        @close="dialogVisible = false"
        width="30%"
        height="40%"
      >
        <div class="passwordAlert">
          ！格式要求：字母(不区分大小)+数字+特殊字符组合的6-20位密码
        </div>
        <hite-form
          ref="form1"
          :model="form1"
          label-width="100px"
          :rules="rules"
          style="padding-top: 20px"
        >
          <hite-form-item label="原密码" prop="oldPassWord">
            <hite-input
              v-model="form1.password"
              :type="showPwd ? 'text' : 'password'"
              placeholder="请输入原密码"
            >
              <svg-icon
                :icon-class="showPwd ? 'eye-see' : 'eye-hidden'"
                slot="append"
                style="width: 16px; height: 16px"
                :class-name="showPwd ? 'eye-see' : 'eye-hidden'"
                @click="showPwd = !showPwd"
              />
            </hite-input>
          </hite-form-item>
          <hite-form-item label="新密码" prop="newPassWord">
            <hite-input
              v-model="form1.newPassWord"
              :type="showPwd1 ? 'text' : 'password'"
              placeholder="请输入原密码"
            >
              <svg-icon
                :icon-class="showPwd1 ? 'eye-see' : 'eye-hidden'"
                slot="append"
                style="width: 16px; height: 16px"
                :class-name="showPwd1 ? 'eye-see' : 'eye-hidden'"
                @click="showPwd1 = !showPwd1"
              />
            </hite-input>
          </hite-form-item>
          <hite-form-item label="确认密码" prop="confirmPassWord">
            <hite-input
              v-model="form1.confirmPassWord"
              :type="showPwd2 ? 'text' : 'password'"
              placeholder="请输入原密码"
            >
              <svg-icon
                :icon-class="showPwd2 ? 'eye-see' : 'eye-hidden'"
                slot="append"
                style="width: 16px; height: 16px"
                :class-name="showPwd2 ? 'eye-see' : 'eye-hidden'"
                @click="showPwd2 = !showPwd2"
              />
            </hite-input>
          </hite-form-item>
        </hite-form>
        <div style="text-align: right; margin: 0">
          <hite-button class="button-before" @click="dialogVisible = false"
            ><span class="fonts-add"> 取消 </span></hite-button
          >
          <hite-button class="button-before" @click="editPassword()"
            ><span class="fonts-add"> 确定 </span></hite-button
          >
        </div>
      </hite-dialog>
    </div>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss">
@import "@/app/systemSetting/account/account.scss";

.passwordAlert {
  width: 528px;
  height: 48px;
  background: rgba(20, 123, 244, 0.3);
  border-radius: 2px 2px 2px 2px;
  opacity: 1;

  font-size: 14px;
  font-family: PingFang SC-Regular, PingFang SC;
  font-weight: 400;
  color: #39adff;
  line-height: 48px;
  text-align: center;
}
</style>