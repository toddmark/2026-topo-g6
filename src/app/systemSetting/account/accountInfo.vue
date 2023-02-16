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
        <hite-button class="button-before" @click="accountEdit()">
          <span class="fonts-add"> 编辑 </span>
        </hite-button>
        <hite-button class="button-before" @click="accountAdd()">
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
              >
                <!-- 每行24分栏 -->
                <el-row>
                  <el-col :span="12">
                    <hite-form-item label="账户" prop="name">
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
                        placeholder=""
                      ></hite-select>
                    </hite-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="12">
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
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item label="状态" prop="status">
                      <hite-select
                        v-model="form.status"
                        :enum="'account_status'"
                        :disabled="true"
                        placeholder=""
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
                      placeholder=""
                      >
                        <svg-icon
                          icon-class="select"
                          slot="append"
                          style="width: 16px; height: 16px"
                          class-name="icon-search"
                        />
                      </hite-input>
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item label="微信">
                      <a style="color: #39adff" v-show="false === weiXin"
                        >未绑定</a
                      >
                      <a style="color: #39adff" v-show="true === weiXin"
                        >已绑定</a
                      >
                    </hite-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="12">
                    <hite-form-item label="邮箱" prop="email">
                      <hite-input
                        v-model="form.email"
                        placeholder=""
                        readonly="readonly"
                      />
                    </hite-form-item>
                  </el-col>
                  <el-col :span="12">
                    <hite-form-item label="钉钉">
                      <a style="color: #39adff" v-show="false === dingDing"
                        >未绑定</a
                      >
                      <a style="color: #39adff" v-show="true === dingDing"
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
                        placeholder=""
                        v-model="form.description"
                        type="textarea"
                        maxlength="255"
                        readonly="readonly"
                      />
                    </hite-form-item>
                  </el-col>
                </el-row>
              </hite-form>
            </main>
          </hite-collapse-item>

          <hite-collapse-item title="角色信息" name="2">
            <main class="content">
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
  </div>
</template>

<script src="./accountInfo.js">
</script>

<style lang="scss">
@import "@/app/systemSetting/account/account.scss";
</style>