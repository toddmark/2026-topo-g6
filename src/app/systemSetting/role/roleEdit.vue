<template>
  <div class="container roleEdit-container">
    <div class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button type="primary" @click="roleBack">返回</hite-button>
        <hite-button type="primary" @click="saveRole">保存</hite-button>
        <hite-permission-button type="primary" permission="sso:role:add" @click="roleAdd">新增</hite-permission-button>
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
                    <hite-form-item label="角色标识" prop="name">
                      <hite-input
                        v-model="form.name"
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
                    <hite-form-item label="角色名称" prop="label">
                      <hite-input v-model="form.label" placeholder="请输入" />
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

            <hite-collapse-item title="账户信息" name="2">
              <main class="content">
                <hite-form-item label="账户" prop="account">
                  <div style="border: 1px solid #20242f">
                    <div class="a-wrapper">
                      <a
                        @click="dialogTableVisible = true"
                        style="margin-left: 12px; color: #39adff"
                      >
                        <svg-icon
                          icon-class="select-blue"
                          style="width: 16px; height: 16px"
                          class-name="select-blue"
                        /><span style="margin-left: 4px">选择</span></a
                      ><a
                        @click="accountDelAll"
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
                            v-show="scope.row.status == '1'"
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
                            v-show="scope.row.status == '2'"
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
                            :enum="'sso_account_status'"
                          ></hite-enum>
                        </div>
                      </template>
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
            <hite-collapse-item title="权限信息" name="3">
              <main class="content">
                <hite-form-item label="权限" prop="account">
                  <div class="tree-wrapper">
                    <div class="left-tab">
                      <ul class="tree-type">
                        <li data-type="menu" class="active">菜单</li>
                        <li data-type="resource">资源</li>
                      </ul>
                    </div>
                    <div class="tree-main">
                      <hite-tree
                        v-show="treeType=='menu'"
                        key="menu"
                        class="filter-tree menu-tree"
                        :indent="24"
                        :data="menuTreeData"
                        :props="{ children: 'children', label: 'title', disabled: 'disabled' }"
                        :highlight-current="true"
                        :expand-on-click-node="false"
                        :check-strictly="true"
                        node-key="id"
                        show-checkbox
                        default-expand-all
                        :render-content="renderMenuContent"
                        ref="menutree"
                        @check-change="menuCheckChange"
                      >
                      </hite-tree>
                      <hite-tree
                        v-show="treeType=='resource'"
                        key="resource"
                        class="filter-tree resource-tree"
                        :indent="24"
                        :data="resourceTreeData"
                        :props="{children: 'children', label: 'label', disabled: 'disabled' }"
                        :highlight-current="true"
                        :expand-on-click-node="false"
                        :check-strictly="true"
                        node-key="id"
                        show-checkbox
                        default-expand-all
                        :render-content="renderResourceContent"
                        ref="resourcetree"
                        @check-change="resourceCheckChange"
                      >
                      </hite-tree>
                    </div>
                  </div>
                </hite-form-item>
              </main>
            </hite-collapse-item>
          </hite-form>
        </hite-collapse>
      </div>
    </div>
    <hite-dialog
      append-to-body
      destroy-on-close
      title="选择账户"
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
              v-show="scope.row.status == '1'"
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
              v-show="scope.row.status == '2'"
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
              :enum="'sso_account_status'"
            ></hite-enum>
          </div>
        </template>
      </hite-main-table>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="dialogTableVisible = false">取消</hite-button>
        <hite-button type="primary" @click="chooseAccountAll">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog title="行权限" :visible.sync="dialogRowPermissonVisible" width="1100px" height="80%" append-to-body destroy-on-close :before-close="closeRowPermisson">
      <div class="dialog-wrapper">
        <hite-filter-panel v-model="vmodel" v-if="dialogRowPermissonVisible" :columns="columns" :mode="'tree'"></hite-filter-panel>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="closeRowPermisson">取消</hite-button>
        <hite-button type="primary" @click="confirmRowPermission">确定</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script src="./roleEdit.js">
</script>

<style lang="scss">
.roleEdit-container {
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
  .tree-wrapper {
    display: flex;
    height: 450px;
    border: 1px solid #20242F;
    .left-tab {
      background: #414654;
      margin-right: 32px;
      ul {
        width: 88px;
        padding: 0;
        margin: 0;
      }
      ul li {
        text-align: center;
        height: 36px;
        line-height: 36px;
        font-size: 14px;
        color: #FFFFFF;
        &.active {
          background: #2C303B;
          border-left: 2px solid #39ADFF;
          color: #39ADFF;
        }
      }
    }
    .tree-main {
      height: calc(100% - 15px);
      margin-top: 15px;
      overflow: auto;
      flex: 1;
      .filter-tree {
        background: transparent;
      }
      .el-tree-node__content {
        margin-bottom: 4px;
      }
      .custom-tree-node {
        height: 32px;
        line-height: 32px;
        .check-group {
          display: inline;
          .el-checkbox {
            margin-right: 10px;
            .el-checkbox__label {
              padding-left: 5px;
            }
          }
        }
        .node-label {
          display: inline-block;
          // width: 114px;
          overflow:hidden;
          white-space:nowrap;
          text-overflow:ellipsis;
          vertical-align: middle;
        }
        .row-permission {
          margin-left: 15px;
        }
      }
      .menu-tree .el-tree-node.is-checked .el-tree-node__content:has(.el-icon-caret-right.is-leaf) {
        background: #363B48;
      }
      .resource-tree .el-tree-node.is-checked .el-tree-node__content {
        background: #363B48;
      }
    }
  }
}
</style>