<template>
  <div class="container accountEdit-container">
    <div class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button type="primary" @click="accountBack">返回</hite-button>
        <hite-button type="primary" @click="saveAccount">保存</hite-button>
        <hite-permission-button
          type="primary"
          permission="sso:account:add"
          @click="accountAdd"
          >新增</hite-permission-button
        >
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
                    <hite-form-item label="账户" prop="name">
                      <hite-input
                        v-model="form.name"
                        maxlength="20"
                        placeholder="请输入"
                        :disabled="true"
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
                  <hite-col :span="12">
                    <hite-form-item label="手机号" prop="mobile">
                      <hite-input
                        v-model="form.mobile"
                        placeholder="请输入"
                        maxlength="11"
                        name="mobile"
                        type="text"
                      />
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="状态" prop="status">
                      <hite-select
                        v-model="form.status"
                        :enum="'sso_account_status'"
                        :disabled="true"
                        placeholder="正常"
                      ></hite-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="人员" prop="userName">
                      <hite-mul-clear-input
                        :items="userItems"
                        paramKey="userId"
                        paramLabel="userName"
                        @closeItem="closePerson"
                        placeholder="请输入"
                      >
                        <div
                          class="append-icon"
                          @click="dialogPersonVisible = true"
                        >
                          <svg-icon
                            icon-class="select"
                            style="width: 16px; height: 16px"
                            class-name="icon-search"
                          />
                        </div>
                      </hite-mul-clear-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="微信">
                      <a
                        @click="(dialogQRCodeVisible = true), (weiXin = true)"
                        style="color: #39adff"
                        v-show="false === weiXin"
                        >未绑定</a
                      >
                      <a
                        @click="weiXin = false"
                        style="color: #39adff"
                        v-show="true === weiXin"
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
                        maxlength="100"
                        placeholder="请输入"
                      />
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="钉钉">
                      <a
                        @click="(dialogQRCodeVisible = true), (dingDing = true)"
                        style="color: #39adff"
                        v-show="false === dingDing"
                        >未绑定</a
                      >
                      <a
                        @click="dingDing = false"
                        style="color: #39adff"
                        v-show="true === dingDing"
                        >已绑定</a
                      >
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

            <hite-collapse-item title="角色信息" name="2">
              <main class="content">
                <hite-form-item label="角色" prop="role">
                  <div style="border: 1px solid #20242f">
                    <div class="a-wrapper">
                      <a
                        @click="dialogRoleVisible = true"
                        style="margin-left: 12px; color: #39adff"
                      >
                        <svg-icon
                          icon-class="select-blue"
                          style="width: 16px; height: 16px"
                          class-name="select-blue"
                        /><span style="margin-left: 4px">选择</span></a
                      ><a
                        @click="roleDelAll"
                        style="margin-left: 6px; color: #39adff"
                      >
                        <svg-icon
                          icon-class="account-del"
                          style="width: 16px; height: 16px"
                          class-name="account-del"
                        /><span style="margin-left: 4px">删除</span></a
                      >
                    </div>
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
                  </div>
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

    <hite-dialog
      destroy-on-close
      title="选择角色"
      :visible.sync="dialogRoleVisible"
      width="90%"
      height="80%"
      @close="dialogRoleVisible = false"
      append-to-body
    >
      <div class="dialog-wrapper">
        <div class="dialog-table">
          <hite-main-table
            ref="tableAll"
            v-model="tableConfigAll"
            :page="pageAll"
            @load="loadPageAll"
          >
          </hite-main-table>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="dialogRoleVisible = false">取消</hite-button>
        <hite-button type="primary" @click="chooseRoleAll">确定</hite-button>
      </div>
    </hite-dialog>

    <hite-dialog
      destroy-on-close
      title="选择人员"
      :visible.sync="dialogPersonVisible"
      width="90%"
      height="80%"
      @close="dialogPersonVisible = false"
      append-to-body
    >
      <div class="dialog-wrapper">
        <div class="dialog-table">
          <hite-main-table
            ref="tablePerson"
            v-model="tableConfigPerson"
            :page="pagePerson"
            @load="loadPagePerson"
          >
            <template v-slot:row="data">
              <hite-org-nav
                v-if="data.column.name =='departmentId'"
                :orgId="data.row.departmentId"  
                >
              </hite-org-nav>
            </template>
          </hite-main-table>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="dialogPersonVisible = false">取消</hite-button>
        <hite-button type="primary" @click="choosePerson">确定</hite-button>
      </div>
    </hite-dialog>

    <hite-dialog
      destroy-on-close
      title="微信扫码绑定账号"
      :visible.sync="dialogQRCodeVisible"
      @close="dialogQRCodeVisible = false"
      class="weixin"
    >
      <div class="QRCode">
        <el-image
          style="
            width: 156px;
            height: 156px;
            text-align: center;
            margin-top: 23px;
          "
          :src="require('@/icons/img/海得二维码(cwt测试用).png')"
          title="点击查看图片"
        />
      </div>
    </hite-dialog>
  </div>
</template>

<script src="./accountEdit.js">
</script>

<style lang="scss">
.accountEdit-container {
  .el-table {
    background-color: #2c303b;
    border: none;
    border-collapse: collapse;
  }
  .a-wrapper {
    line-height: 36px;
  }
  .pagination {
    margin-left: 24px;
    margin-right: 24px;
    display: flex;
    justify-content: flex-end;
  }
  .QRCode {
    height: 200px;
    width: 200px;
    background: white;
    display: inline-block;
    border-radius: 8px 8px 8px 8px;
  }
  .el-dialog__wrapper {
    text-align: center;
    .el-dialog {
      width: 360px;
      height: 400px;
      background: transparent;
    }
    .el-dialog__header {
      height: 100px;
      background-color: #363a43;
      border: none;
      padding: 0 24px;
      .el-dialog__title {
        font-size: 24px;
        font-weight: 500;
        color: #ffffff;
        line-height: 100px;
        text-align: center;
        display: inline-block;
      }
    }
    .el-dialog__body {
      height: 300px;
      padding: 20px 24px 0px;
      background: #363a43;
    }
  }
}
</style>