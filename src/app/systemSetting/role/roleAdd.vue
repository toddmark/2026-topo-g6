<template>
  <div class="container roleAdd-container">
    <div class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button @click="roleBack">返回</hite-button>
        <hite-button :disabled="!permissionTypeCheck" @click="saveRole">保存</hite-button>
      </div>
      <div class="main-content">
        <hite-collapse>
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
                      <hite-input v-model="form.name" placeholder="请输入" />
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
                  <div v-if="ifIpRole" class="ip-range-tip">
                    <i style="color: #46a0fc;" class="el-icon-info"></i>
                    当前角色的权限模版为 “网段限定”，则关联的账户无法再绑定其他任何角色
                  </div>
                  <div v-if="ifResourceRole" class="ip-range-tip">
                    <i style="color: #46a0fc;" class="el-icon-info"></i>
                    资源限定角色绑定的账户，只能绑定一个或者多个资源绑定角色，不可绑定其他类型角色
                  </div>
                  <div class="main-table-container">
                    <div class="a-wrapper">
                      <a
                        @click="dialogTableVisible = true"
                        style="margin-left: 12px; color: #39adff"
                      >
                        <span style="margin-left: 4px">选择</span></a
                      ><a
                        @click="accountDelAll"
                        style="margin-left: 6px; color: #39adff"
                      >
                        <span style="margin-left: 4px">删除</span></a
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
                          <hite-enum
                            :value="scope.row.status"
                            :enum="'sso_account_status'"
                          ></hite-enum>
                        </div>
                      </template>
                    </hite-static-table>
                    <div class="pagination" v-show="tableAccountSelected.length / pageSizeSelected > 1">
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
            <hite-collapse-item title="权限信息" name="3">
              <main class="content">
                <hite-form-item label="权限模板">
                  <hite-radio-group v-model="form.type" @change="roleTemplateChange">
                    <el-radio label="custom">自定义</el-radio>
                    <el-radio label="ipRange">网段限定</el-radio>
                    <el-radio label="resource">资源限定</el-radio>
                  </hite-radio-group>
                </hite-form-item>
                <hite-form-item v-if="form.type ==='ipRange'" label="IP网段" prop="ipRange">
                  <hite-ip-range
                    v-model="form.ipRange"
                    :multiple="true"
                    :modes="['ip', 'subnet', 'range']"
                    default-mode="subnet"
                  ></hite-ip-range>
                </hite-form-item>
                <hite-form-item label="权限" prop="account">
                  <div class="tree-wrapper">
                    <div class="left-tab">
                      <ul class="tree-type">
                        <li data-type="menu" class="active">菜单</li>
                        <li data-type="resource">资源</li>
                        <li data-type="topo">拓扑图</li>
                      </ul>
                    </div>
                    <div class="tree-main" v-show="treeType=='menu'" v-loading="!refreshMenuTree">
                      <div class="header-title">
                        <div class="col column-name" :style="'width:' + (153 + (menuLevel - 1) * 24) + 'px;'">目录</div>
                        <div class="col param-key" style="flex: 1; overflow: hidden; text-overflow: ellipsis;">权限</div>
                      </div>
                      <hite-tree
                        v-if="refreshMenuTree"
                        key="menu"
                        class="filter-tree menu-tree"
                        :indent="24"
                        :data="menuTreeData"
                        :props="{ children: 'children', label: 'title', disabled: 'disabled' }"
                        :highlight-current="true"
                        :expand-on-click-node="false"
                        :check-strictly="false"
                        node-key="id"
                        show-checkbox
                        default-expand-all
                        :render-content="renderMenuContent"
                        ref="menutree"
                        @check-change="menuCheckChange"
                      >
                      </hite-tree>
                    </div>
                    <div class="tree-main" v-show="treeType=='resource'">
                      <div
                        class="header-title"
                        v-if="['custom','ipRange'].includes(this.form.type)"
                      >
                        <div class="col column-name" :style="'width:' + (176 + (menuLevel - 1) * 24) + 'px;'">资源类型</div>
                        <div class="col param-key" style="flex: 1; overflow: hidden; text-overflow: ellipsis;">权限</div>
                      </div>
                      <hite-tree
                        v-show="['custom','ipRange'].includes(this.form.type)"
                        key="resource"
                        class="filter-tree resource-tree"
                        :indent="24"
                        :data="resourceTreeData"
                        :props="{children: 'children', label: 'label', disabled: 'disabled'}"
                        :highlight-current="true"
                        :expand-on-click-node="false"
                        :check-strictly="false"
                        node-key="id"
                        show-checkbox
                        default-expand-all
                        :render-content="renderResourceContent"
                        ref="resourcetree"
                        @check-change="resourceCheckChange"
                      >
                      </hite-tree>

                      <div class="resource-picker-container">
                        <ResourcePicker
                          v-show="['resource'].includes(this.form.type)"
                          @update:page="handlePageUpdate"
                          :resourceIds="tableDataBackToRole.resourceIds"
                        />
                      </div>
                    </div>
                    <div class="table-main" v-show="treeType=='topo'">
                      <topo-table
                        :data="topoPermission.tableData"
                        :checkAll="topoPermission.checkAll"
                        :disableAll="topoPermission.disableAll"
                        :indeterminate="topoPermission.indeterminate"
                        :roleType="form.type"
                        @check-change="handleTopoCheckChange"
                      >
                      </topo-table>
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
      destroy-on-close
      title="账户"
      :visible.sync="dialogTableVisible"
      @close="dialogTableVisible = false"
      height="80%"
    >
      <div class="dialog-wrapper">
        <div class="dialog-table">
          <hite-main-table
            v-if="dialogTableVisible"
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
                <hite-enum
                  :value="scope.row.status"
                  :enum="'sso_account_status'"
                ></hite-enum>
              </div>
            </template>
          </hite-main-table>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="dialogTableVisible = false">取消</hite-button>
        <hite-button @click="chooseAccountAll">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog class="common-dialog" title="行权限配置" :visible.sync="dialogRowPermissonVisible" width="1100px" height="80%" @close="closeRowPermisson">
      <div class="dialog-wrapper dialog-form">
        <hite-form>
          <hite-form-item label="资源" label-width="50px">
            <hite-filter-panel v-model="vmodel" v-if="dialogRowPermissonVisible" :columns="columns" :level-limit="3">
              <div v-if="treeType === 'resource'" slot="headers">
                <hite-button type="text" class="add-filter">
                  <span class="add-text" @click="openResourceDialog">命中资源清单</span>
                </hite-button>
              </div>
            </hite-filter-panel>
          </hite-form-item>
        </hite-form>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeRowPermisson">取消</hite-button>
        <hite-button @click="confirmRowPermission">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog class="common-dialog target-resource-dialog" :visible.sync="dialogResourceVisible" title="命中资源清单" width="75%" top="9vh" @close="closeResource">
      <div class="dialog-wrapper">
        <div class="dialog-table">
          <hite-main-table ref="table" v-if="dialogResourceVisible" v-model="resourceConfig" :page="resourcePage" border @load="loadResourcePage">
          </hite-main-table>
        </div>
      </div>
    </hite-dialog>
  </div>
</template>

<script src="./roleAdd.js">
</script>

<style lang="scss" scoped>
.roleAdd-container {
  .ip-range-tip {
    background: rgba(20, 137, 244, 0.1);
    padding-left: 4px;
    border-radius: 4px;
    margin-bottom: 4px;
  }
}
</style>

<style lang="scss">
.roleAdd-container {
  .resource-picker-container {
    height: 700px;
    ::v-deep {
      .main-table-container .table-content {
        overflow: hidden;
      }
    }
  }
  .hite-collapse .el-collapse-item__wrap .el-collapse-item__content {
    padding-bottom: 11px;
    .content {
      padding-top: 16px;
    }
  }
  .tree-wrapper {
    display: flex;
    .left-tab {
      background: var(--roleinfo-left-tab-bg-color);
      border: 1px solid var(--static-table-wrapper-border-color);
      border-right: none;
      // margin-right: 32px;
      cursor: pointer;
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
        color: var(--basic-font-color);
        &.active {
          background: var(--roleinfo-left-tab-active-bg-color);
          border-left: 2px solid var(--el-tree-node__content-active-color);
          color: var(--el-tree-node__content-active-color);
        }
      }
    }
    .table-main {
      flex: 1;
      overflow: hidden;
      .el-table th.el-table__cell > .cell {
        padding-left: 12px;
      }
      .el-checkbox__input.is-disabled + span.el-checkbox__label {
        color: var(--basic-font-color);
      }
      .el-checkbox .el-checkbox__input.is-disabled {
        .el-checkbox__inner {
          background-color: var(--el-checkbox__input-is-disabled-checkbox__inner-bg);
          border-color: var(--el-checkbox__input-is-disabled-checkbox__inner-border);
        }
        &.is-checked .el-checkbox__inner {
          background-color: var(--el-radio__inner-disabled-checked-bg);
          border-color: var(--el-checkbox__input-is-disabled-checkbox__inner-border);
        }
      }
    }
    .tree-main {
      border: 1px solid var(--static-table-wrapper-border-color);
      border-left: none;
      padding-top: 8px;
      padding-left: 8px;
      padding-right: 8px;
      flex: 1;
      .header-title {
        height: 40px;
        padding-left: 7px;
        display: flex;
        align-items: center;
        background: var(--header-row-class-name-bg);
        color: var(--basic-font-color);

        .col {
          height: 100%;
          line-height: 38px;
          // padding-left: 12px;
          // padding-right: 12px;
          color: var(--basic-font-color);
          font-weight: bold;

          &:nth-child(n+2) {
            // border-left: 1px solid var(--header-row-class-name-border-color);
          }
        }
      }
      .filter-tree {
        background: transparent;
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
    }
  }
}
.target-resource-dialog {
  .el-dialog__body {
    border-radius: 0 0 8px 8px;
    padding-bottom: 10px;
  }
}
</style>
