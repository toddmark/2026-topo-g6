<template>
  <div class="container roleInfo-container">
    <div class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button @click="roleBack">返回</hite-button>
        <hite-button permission="sso:role:edit" @click="roleEdit" v-if="form.flag === '1'">编辑</hite-button>
        <hite-button permission="sso:role:add" @click="roleAdd">新增</hite-button>
      </div>
      <div class="main-content">
        <hite-collapse>
          <hite-form
            ref="form"
            :model="form"
            label-width="100px"
          >
            <hite-collapse-item title="基本信息" name="1">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="角色标识" prop="name">
                      <hite-input v-model="form.name" readonly="readonly" />
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="标记">
                      <hite-select
                        v-model="form.flag"
                        :enum="'system_flag'"
                        :disabled="true"
                      ></hite-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="角色名称" prop="label">
                      <hite-input v-model="form.label" readonly="readonly" />
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="24">
                    <hite-form-item label="描述" prop="description">
                      <hite-input
                        :rows="3"
                        v-model="form.description"
                        type="textarea"
                        maxlength="255"
                        readonly="readonly"
                      />
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main>
            </hite-collapse-item>

            <hite-collapse-item title="账户信息" name="2">
              <main class="content">
                <hite-form-item label="账户">
                  <div class="main-table-container">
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
            <hite-collapse-item  v-show="form.flag === '1'" title="权限信息" name="3">
              <main class="content">
                <hite-form-item label="权限模板">
                  <hite-radio-group :disabled="true" v-model="form.type" @change="roleTemplateChange">
                    <el-radio label="custom">自定义</el-radio>
                    <el-radio label="ipRange">网段限定</el-radio>
                    <el-radio label="resource">资源限定</el-radio>
                  </hite-radio-group>
                </hite-form-item>
                <hite-form-item v-if="form.type ==='ipRange'" label="IP网段">
                  <hite-ip-range
                    v-model="form.ipRange"
                    :multiple="true"
                    :modes="['ip', 'subnet', 'range']"
                    default-mode="subnet"
                    :disabled="true"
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
                    <div class="tree-main" v-show="treeType=='menu'">
                      <hite-tree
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
                      >
                      </hite-tree>
                    </div>
                    <div class="tree-main" v-show="treeType=='resource'">
                      <hite-tree
                        v-if="['custom','ipRange'].includes(this.form.type)"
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
                      >
                      </hite-tree>

                      <div class="resource-picker-container">
                        <ResourcePicker
                          v-if="['resource'].includes(this.form.type)"
                          :resourceIds="resourceIds"
                          readOnly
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
                        disabled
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
    <hite-dialog class="common-dialog row-permission-dialog" title="行权限配置" :visible.sync="dialogRowPermissonVisible" width="1100px" height="80%" @close="closeRowPermisson">
      <div class="dialog-wrapper dialog-form">
        <hite-form>
          <hite-form-item label="资源" label-width="50px">
            <hite-filter-panel v-model="vmodel" v-if="dialogRowPermissonVisible" :columns="columns" :level-limit="3" readonly forceShowHeader>
              <div v-if="treeType === 'resource'" slot="headers">
                <hite-button type="text" class="add-filter">
                  <span class="add-text" @click="openResourceDialog">命中资源清单</span>
                </hite-button>
              </div>
            </hite-filter-panel>
          </hite-form-item>
        </hite-form>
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

<script src="./roleInfo.js">
</script>

<style lang="scss">
.roleInfo-container {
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
        cursor: pointer;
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
.row-permission-dialog, .target-resource-dialog {
  .el-dialog__body {
    border-radius: 0 0 8px 8px;
    padding-bottom: 10px;
  }
}
</style>
