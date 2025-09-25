<template>
  <div class="container app-account-detail">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button key="back" @click="goback">返回</hite-button>
        <hite-button
          v-if="ifDetailMode && form.status && form.status !== '2'"
          key="edit"
          permission="sso:account:edit"
          @click="toEditPage"
          >编辑
        </hite-button>
        <hite-button
          v-if="ifAddMode || ifEditMode"
          key="save"
          :loading="saving"
          permission="sso:account:edit"
          :disabled="(ifAddMode || ifEditMode) && !unsave"
          @click="save"
          >保存
        </hite-button>
        <hite-button
          v-if="ifEditMode || ifDetailMode"
          key="add"
          permission="sso:account:add"
          @click="toAddPage"
          >新增
        </hite-button>
      </div>
      <div class="main-content">
        <hite-collapse>
          <hite-form
            ref="form"
            :model="form"
            label-width="100px"
            :rules="rules"
            :disabled="ifDetailMode"
          >
            <hite-collapse-item title="基本信息" name="1">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="appId" prop="name">
                      <hite-input
                        v-model="form.name"
                        maxlength="20"
                        placeholder=""
                        :disabled="ifDetailMode || ifEditMode"
                      />
                    </hite-form-item>
                  </hite-col>
                  <hite-col v-if="ifAddMode" :span="12">
                    <hite-form-item label="appSecret" prop="password">
                      <hite-input-password
                        v-model="form.password"
                        placeholder="请输入"
                        :maxlength="255"
                      ></hite-input-password>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="状态" prop="status">
                      <hite-select
                        v-model="form.status"
                        enum="sso_account_status"
                        placeholder=""
                      ></hite-select>
                    </hite-form-item>
                  </hite-col>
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
                <hite-form-item label="角色" prop="tableRoleSelected">
                  <el-checkbox-group v-model="form.tableRoleSelected" />
                  <div class="main-table-container">
                    <div class="a-wrapper" v-if="ifEditMode || ifAddMode">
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
                      ref="tableSelected"
                      :value="
                        form.tableRoleSelected.slice(
                          (currentPageSelected - 1) * pageSizeSelected,
                          currentPageSelected * pageSizeSelected
                        )
                      "
                      :config="tableConfigSelected"
                    >
                    </hite-static-table>
                    <div
                      class="pagination"
                      v-show="
                        form.tableRoleSelected.length / pageSizeSelected > 1
                      "
                    >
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
                  </div>
                </hite-form-item>
              </main>
            </hite-collapse-item>
          </hite-form>
        </hite-collapse>
      </div>
    </section>

    <hite-dialog
      destroy-on-close
      title="角色"
      :visible.sync="dialogRoleVisible"
      height="80%"
      @close="dialogRoleVisible = false"
    >
      <div class="dialog-wrapper">
        <div class="dialog-table">
          <hite-main-table
            v-if="dialogRoleVisible"
            ref="tableAll"
            v-model="tableConfigAll"
            :page="pageAll"
            @load="loadPageAll"
          >
            <template v-slot:row="data">
              <span v-if="data.column.name === 'type'">
                {{ data.row.type === "ipRange" ? "网段限定" : "自定义" }}
              </span>
            </template>
          </hite-main-table>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="dialogRoleVisible = false"
          >取消</hite-button
        >
        <hite-button @click="chooseRoleAll">确定</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script src="./detail.js"></script>

<style lang="scss" scoped></style>
