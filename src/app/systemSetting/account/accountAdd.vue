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
                      <hite-input v-model="form.name" placeholder="请输入" />
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item label="标记">
                      <hite-select
                        v-model="form.flag"
                        :enum="'system_flag'"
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
                        v-model="form.mobile"
                        placeholder="请输入"
                        maxlength="11"
                        name="mobile"
                        type="text"
                      />
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item label="状态" prop="status">
                      <hite-select
                        v-model="form.status"
                        :enum="'account_status'"
                        :disabled="true"
                        placeholder="正常"
                      ></hite-select>
                    </hite-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="12">
                    <!-- <hite-form-item label="报表模板" prop="reportTemplateId">
                      <hite-input :value="reportTemplateName" readonly="readonly">
                        <svg-icon
                          icon-class="select"
                          slot="append"
                          style="width: 16px; height: 16px"
                          class-name="icon-search"
                          @click="openReportTemplateDialog"
                        />
                      </hite-input>
                      <input v-model="form.reportTemplateId" type="hidden" />
                    </hite-form-item> -->
                    <hite-form-item label="人员" prop="userName">
                      <hite-input
                        v-model="form.userName"
                        readonly="readonly"
                        placeholder="请输入"
                      >
                        <svg-icon
                          icon-class="select"
                          slot="append"
                          style="width: 16px; height: 16px"
                          class-name="icon-search"
                          @click="dialogPersonVisible"
                        />
                      </hite-input>
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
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
                        >未绑定</a
                      >
                      <a
                        @click="dingDing = false"
                        style="color: #39adff"
                        v-show="true === dingDing"
                        >已绑定</a
                      >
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
      append-to-body
    >
      <main class="content">
        <hite-main-table
          ref="tableAll"
          v-model="tableConfigAll"
          :page="pageAll"
          @load="loadPageAll"
        >
        </hite-main-table>
      </main>
      <div class="handle-box">
        <hite-button class="button-before" @click="chooseRoleAll()">
          <span class="fonts-add"> 提交 </span>
        </hite-button>

        <hite-button class="button-before" @click="dialogTableVisible = false">
          <span class="fonts-add"> 取消 </span>
        </hite-button>
      </div>
    </hite-dialog>

    <!-- 显示全部人员的表格 -->
    <hite-dialog
      destroy-on-close
      title="人员表"
      :visible.sync="dialogPersonVisible"
      width="90%"
      height="80%"
      @close="dialogPersonVisible = false"
    >
      <main class="content">
        <hite-main-table
          ref="tablePerson"
          v-model="tableConfigPerson"
          :page="pagePerson"
          @load="loadPagePerson"
        >
        </hite-main-table>

        <div class="handle-box">
          <hite-button class="button-before" @click="choosePerson()">
            <span class="fonts-add"> 提交 </span>
          </hite-button>

          <hite-button
            class="button-before"
            @click="dialogTableVisible = false"
          >
            <span class="fonts-add"> 取消 </span>
          </hite-button>
        </div>
      </main>
    </hite-dialog>

    <hite-dialog
      destroy-on-close
      title="扫码绑定账号"
      :visible.sync="dialogQRCodeVisible"
      @close="dialogQRCodeVisible = false"
    >
      <img src="@/icons/img/海得二维码(cwt测试用).png" />
    </hite-dialog>
  </div>
</template>

<script src="./accountAdd.js">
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