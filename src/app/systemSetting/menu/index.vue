<template>
  <div class="container menu-container">
    <left-right-template
      :leftWidth="260"
      height="100%"
      containerBackGroundColor="#2C303B"
    >
      <div class="leftsideBody" slot="leftside">
        <div class="search-wrapper">
          <hite-input
            placeholder="关键词搜索"
            v-model="filterText"
            style="flex: 1; height: 32px"
          >
            <i slot="suffix" class="el-input__icon el-icon-search"></i>
          </hite-input>
          <div class="btn-wrapper" v-if="!isReadonly && visible">
            <svg-icon
              icon-class="save"
              style="width: 16px; height: 16px"
              class-name="save"
              @click="saveMenu"
            />
          </div>
          <div class="btn-wrapper" v-if="isReadonly && visible">
            <svg-icon
              icon-class="white-edit"
              style="width: 16px; height: 16px"
              class-name="white-edit"
              @click="canEditor"
            />
          </div>
          <div class="btn-wrapper" v-else-if="!isReadonly && visible">
            <svg-icon
              icon-class="refresh-white"
              style="width: 16px; height: 16px"
              class-name="refresh-white"
              @click="getData"
            />
          </div>
        </div>
        <div class="left-flexible-wrapper">
          <hite-tree
            v-if="isReadonly"
            class="filter-tree"
            :data="treeData"
            :props="defaultProps"
            :highlight-current="true"
            :expand-on-click-node="false"
            :draggable="false"
            :allow-drop="allowDrop"
            node-key="name"
            default-expand-all
            :filter-node-method="filterNode"
            @node-click="getMenuInfo"
            :render-content="renderContent"
            ref="tree"
          >
          </hite-tree>
          <hite-tree
            v-else
            class="filter-tree"
            :data="treeData"
            :props="defaultProps"
            :highlight-current="true"
            :expand-on-click-node="false"
            :draggable="true"
            :allow-drop="allowDrop"
            node-key="name"
            default-expand-all
            :filter-node-method="filterNode"
            @node-click="getMenuInfo"
            :render-content="renderContent"
            ref="tree"
          >
          </hite-tree>
        </div>
      </div>
      <div class="rightsideCollapseBody" slot="rightside">
        <section class="right-flexible-wrapper">
          <hite-form
            :model="form"
            :rules="rules"
            label-position="right"
            label-width="120px"
            ref="form"
            class="content-form"
          >
            <hite-collapse v-model="activeNames">
              <!-- :title="toAdd? '新建菜单': '基本信息'" -->
              <hite-collapse-item :title="'基本信息'" name="1">
                <main class="content">
                  <hite-row>
                    <hite-col :span="12">
                      <hite-row>
                        <hite-form-item label="菜单标识" prop="name">
                          <hite-input
                            v-model="form.name"
                            maxlength="50"
                            ref="form1"
                            :disabled="true"
                            :placeholder="isReadonly? '': '请输入'"
                          ></hite-input>
                        </hite-form-item>
                      </hite-row>
                      <hite-row>
                        <hite-form-item label="菜单名称" prop="title">
                          <hite-input
                            v-model="form.title"
                            maxlength="20"
                            :readonly="isReadonly"
                            :placeholder="isReadonly? '': '请输入'"
                          ></hite-input>
                        </hite-form-item>
                      </hite-row>
                    </hite-col>
                    <hite-col :span="12" class="avater-col">
                      <hite-row>
                        <hite-form-item label="菜单图标">
                          <!-- <hite-input v-if="form.icon == ''" v-model="form.icon"></hite-input> -->
                          <div class="avater">
                            <img-sele-upload
                              @finish="upfinish"
                              category="menu.icon"
                              :imgSize="24"
                              :disabled="isReadonly"
                              insetType="menu"
                              ref="imgupload"
                            >
                              <div :class="['avater-img', {normal: !isReadonly}]">
                                <img
                                  :src="'ops/api/v1/icon/download/' + form.icon"
                                  v-if="form.icon"
                                  style="height: 100%; width: 100%; border-radius: 8px;"
                                />
                                <img
                                  src="ops/api/v1/icon/download/sys_menu_default"
                                  v-else
                                  style="height: 100%; width: 100%; border-radius: 8px;"
                                />
                                <div class="img-cover" @click.stop="deleteImg" v-if="!isReadonly">
                                  <svg-icon
                                    class="icon-item white-close"
                                    icon-class="white-close"
                                    title="关闭"
                                  />
                                </div>
                              </div>
                            </img-sele-upload>
                            <div class="avater-word" v-if="form.icon == ''  && !isReadonly">
                              <span>(请上传图片,尺寸16*16像素)</span>
                            </div>
                          </div>
                        </hite-form-item>
                      </hite-row>
                    </hite-col>
                  </hite-row>
                  <hite-row>
                    <hite-form-item label="描述" prop="description">
                      <hite-input
                        :rows="3"
                        v-model="form.description"
                        :placeholder="isReadonly? '': '请输入'"
                        type="textarea"
                        maxlength="255"
                        :readonly="isReadonly"
                      ></hite-input>
                    </hite-form-item>
                  </hite-row>
                </main>
              </hite-collapse-item>
              <hite-collapse-item
                title="界面信息"
                name="2"
                v-if="toAdd || isSelectNodeLeaf"
              >
                <main class="content">
                  <hite-row>
                    <hite-col :span="12">
                      <hite-row>
                        <hite-form-item label="界面类型">
                          <hite-select
                            v-model="form.type"
                            :enum="'sso_menu_type'"
                            :placeholder="isReadonly? '': '请选择'"
                            :disabled="isReadonly"
                          ></hite-select>
                        </hite-form-item>
                        <hite-form-item
                          :label="form.parameters.form"
                          v-if="form.type === 'form' && !isReadonly"
                        >
                          <form-select
                            v-model="form.parameters.form"
                          ></form-select>
                        </hite-form-item>
                        <hite-form-item
                          :label="form.parameters.form"
                          v-else-if="form.type === 'form' && isReadonly"
                        >
                          <hite-input
                            v-model="form.parameters.form"
                            readonly
                          ></hite-input>
                        </hite-form-item>
                        <hite-form-item
                          label="仪表盘"
                          prop="dashBoardId"
                          v-if="form.type === 'dashboard'"
                        >
                          <hite-input
                            v-model="form.dashBoardId"
                            type="hidden"
                            v-show="false"
                          />
                          <hite-input
                            v-model="form.dashBoardName"
                            readonly="readonly"
                          >
                            <div class="append-icon" slot="append" @click="openDashBoard">
                              <svg-icon
                                icon-class="select"
                                style="width: 16px; height: 16px"
                                class-name="icon-search"
                              />
                            </div>
                          </hite-input>
                        </hite-form-item>
                        <hite-form-item
                          label="PATH"
                          prop="path"
                          v-if="form.type === 'outer'"
                        >
                          <hite-input
                            v-model="form.path"
                            :placeholder="isReadonly? '': '请输入'"
                            :readonly="isReadonly"
                          >
                            <div class="append-icon" slot="append" @click="toReviewPATH">
                              <svg-icon
                                icon-class="eye-open"
                                style="width: 16px; height: 16px"
                                class-name="eye-open"
                              />
                            </div>
                          </hite-input>
                        </hite-form-item>
                      </hite-row>
                    </hite-col>
                  </hite-row>
                </main>
              </hite-collapse-item>
              <hite-collapse-item title="权限信息" name="3">
                <main class="content">
                  <!-- 新增按钮 -->
                  <!-- <div class="btns-wrapper">
                    <hite-button type="primary" @click="createAuth"
                      >新增</hite-button
                    >
                  </div> -->
                  <!-- 角色权限 -->
                  <!-- <el-table
                    :data="form.rolesPrivilsList"
                    :highlight-current-row="true"
                    :row-key="getRowKeys"
                    ref="rolesPrivilsTable"
                    @row-click="rolesPrivilsRowClick"
                    border
                  >
                    <el-table-column
                      prop="role"
                      label="角色"
                      class-name="blue-column"
                      label-class-name="label-column"
                    >
                      <template slot-scope="scope">
                        <div class="role-wrapper">
                          <div class="role-input">
                            <span
                              v-for="item in scope.row.roles"
                              :key="item.id"
                            >
                              {{ item["角色"]
                              }}<i
                                class="el-icon el-icon-circle-close"
                                @click="delRoleItem(scope.row.roles, item)"
                              ></i>
                            </span>
                          </div>
                          <hite-button
                            slot="append"
                            icon="el-icon-search"
                            @click="openRole(scope.row)"
                          ></hite-button>
                        </div>
                        <hite-input
                          v-model="form.rolesPrivilsList.roles"
                          type="hidden"
                          v-show="false"
                        ></hite-input>
                      </template>
                    </el-table-column>
                    <el-table-column
                      prop="auth"
                      label="权限"
                      class-name="blue-column"
                      label-class-name="label-column"
                    >
                      <template slot-scope="scope">
                        <hite-checkbox-group
                          v-model="scope.row.privils"
                          @change="handleCheckedAuthsChange"
                        >
                          <hite-checkbox label="running" disabled
                            >运行</hite-checkbox
                          >
                          <hite-checkbox label="new">新增</hite-checkbox>
                          <hite-checkbox label="del">删除</hite-checkbox>
                        </hite-checkbox-group>
                      </template>
                    </el-table-column>
                    <el-table-column
                      label="操作"
                      width="149"
                      min-width="115"
                      label-class-name="label-column"
                    >
                      <template slot-scope="scope">
                        <hite-tooltip content="删除" placement="top">
                          <hite-button
                            @click="delRolesPrivils(scope.row)"
                            type="text"
                          >
                            <svg-icon
                              icon-class="account-del"
                              style="width: 16px; height: 16px"
                              class-name="account-del"
                            />
                          </hite-button>
                        </hite-tooltip>
                      </template>
                    </el-table-column>
                  </el-table> -->
                </main>
              </hite-collapse-item>
            </hite-collapse>
          </hite-form>
        </section>
      </div>
    </left-right-template>
    <!-- 仪表盘 -->
    <!-- <hite-dialog
      title="仪表盘"
      :visible.sync="dialogDashBoardVisible"
      destroy-on-close
      @close="dialogDashBoardVisible = false"
      width="80%"
      height="80%"
      append-to-body
    >
      <div class="dialog-wrapper">
        <div class="dashBoard-table">
          <el-table
            :data="dashBoardTableData"
            :highlight-current-row="true"
            :row-key="getRowKeys"
            @row-click="dashBoardRowClick"
            ref="dashBoardTable"
            border
          >
            <el-table-column
              prop="title"
              label="名称"
              class-name="blue-column"
              label-class-name="label-column"
            >
            </el-table-column>
          </el-table>
        </div>
        <div slot="footer" class="dialog-footer">
          <hite-button type="primary" @click="confirmDashBoard"
            >提交</hite-button
          >
        </div>
      </div>
    </hite-dialog> -->
    <!-- 角色 -->
    <!-- 显示全部role的表格 -->
    <!-- <hite-dialog
      destroy-on-close
      title="选择角色"
      :visible.sync="dialogRoleVisible"
      width="90%"
      height="80%"
      @close="dialogRoleVisible = false"
      append-to-body
    >
      <hite-main-table
        ref="tableAll"
        v-model="tableConfigAll"
        :page="pageAll"
        @load="loadPageAll"
      >
      </hite-main-table>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="dialogRoleVisible = false">取消</hite-button>
        <hite-button type="primary" @click="confirmRole">确定</hite-button>
      </div>
    </hite-dialog> -->
    <!-- <hite-dialog
      title="角色"
      :visible.sync="dialogRoleVisible"
      destroy-on-close
      @close="dialogRoleVisible = false"
      width="80%"
      height="80%"
      append-to-body
    >
      <div class="dialog-wrapper">
        <div class="dashBoard-table">
          <el-table
            :data="roleTableData"
            :highlight-current-row="true"
            :row-key="getRowKeys"
            @selection-change="handleRolesSelect"
            ref="roleTable"
            border
          >
            <el-table-column type="selection" column-key="id" width="55">
            </el-table-column>
            <el-table-column
              prop="角色"
              label="角色"
              class-name="blue-column"
              label-class-name="label-column"
            >
            </el-table-column>
            <el-table-column
              prop="描述"
              label="描述"
              min-width="25%"
              class-name="white-column"
              label-class-name="label-column"
            >
            </el-table-column>
            <el-table-column
              prop="标记"
              label="标记"
              min-width="10%"
              sortable
              class-name="white-column"
              label-class-name="label-column"
            >
            </el-table-column>
            <el-table-column
              prop="更新时间"
              label="更新时间"
              min-width="25%"
              class-name="white-column"
              label-class-name="label-column"
              sortable
            >
            </el-table-column>
          </el-table>
        </div>

        <div class="pagination">
          <el-pagination
            @size-change="roleHandleSizeChange"
            @current-change="roleHandleCurrentChange"
            :current-page="roleCurrentPage"
            :page-sizes="rolePageSizes"
            :page-size="rolePageSize"
            layout="total, sizes, prev, pager, next, jumper"
            :total="roleTotalCount"
            popper-class="select_bottom"
          >
          </el-pagination>
        </div>
        <div slot="footer" class="dialog-footer">
          <hite-button type="primary" @click="confirmRole">提交</hite-button>
        </div>
      </div>
    </hite-dialog> -->
    <!-- 外部界面预览 -->
    <hite-dialog
      title="预览"
      :visible.sync="dialogReviewVisible"
      destroy-on-close
      width="80%"
      height="80%"
      @close="dialogReviewVisible = false"
      append-to-body
    >
      <div class="dialog-wrapper">
        <iframe :src="form.path" style="height: 100%; width: 100%" />
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="dialogReviewVisible = false">取消</hite-button>
      </div>
    </hite-dialog>
    <!-- 新增时提示必填项 -->
    <hite-dialog
      title="提示"
      :visible.sync="dialogAddVisible"
      width="30%"
      :show-close="false"
      :close-on-click-modal="false"
      @close="dialogAddVisible = false"
      :close-on-press-escape="false"
      destroy-on-close
    >
      <hite-form
        :model="form"
        :rules="rules"
        label-position="right"
        label-width="120px"
        ref="form1"
        class="content-form"
      >
        <hite-form-item label="菜单标识" prop="name">
          <hite-input
            v-model="form.name"
            maxlength="50"
            placeholder="请输入"
          ></hite-input>
        </hite-form-item>
        <hite-form-item label="菜单名称" prop="title">
          <hite-input
            v-model="form.title"
            maxlength="20"
            placeholder="请输入"
          ></hite-input>
        </hite-form-item>
      </hite-form>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="dialogDel()">取消</hite-button>
        <hite-button type="primary" @click="dialogAdd">保存</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>

<script src="./index.js">
import formSelect from "@/app/form/item/formSelect.vue";
</script>

<style lang="scss">
.menu-container {
  .search-wrapper {
    display: flex;
    align-items: center;
    margin-bottom: 11px;

    .el-icon {
      font-size: 16px;
      padding: 5px;
      margin-left: 5px;
    }

    .btn-wrapper {
      width: 32px;
      height: 32px;
      text-align: center;
      line-height: 32px;
      background: rgba(199, 208, 229, 0.1);
      border-radius: 4px 4px 4px 4px;
      margin-left: 8px;
    }
  }

  .left-flexible-wrapper {
    .filter-tree {
      background-color: transparent;
    }
  }

  .menuSideTop {
    // width: 259px;
    height: 48px;
    background: #3a5a98;
    border-radius: 0px 0px 0px 0px;
    opacity: 1;

    font-size: 14px;
    font-weight: 400;
    color: #ffffff;
    line-height: 22px;
    padding-top: 11px;
    padding-left: 24px;
  }

  .right-flexible-wrapper {
    .content {
      .role-wrapper {
        display: flex;

        .role-input {
          color: #fff;
          background: #21242c;
          width: 300px;
          height: 40px;
          line-height: 40px;
          padding: 2px 4px;
          white-space: nowrap;
          border-radius: 2px 2px 2px 2px;
          overflow-x: auto;
          scrollbar-width: none;
          -ms-overflow-style: none;

          &::-webkit-scrollbar {
            display: none;
          }

          &:hover {
            border-color: #c0c4cc;
          }

          span {
            display: inline-block;
            border: 1px solid #b3d8ff;
            border-radius: 2px;
            padding-left: 4px;
            padding-right: 4px;
            font-size: 14px;
            height: 20px;
            line-height: 20px;
            color: #409eff;
            background: #ecf5ff;

            &:not(:first-child) {
              margin-left: 5px;
            }

            .el-icon {
              margin-left: 5px;
              cursor: pointer;
            }
          }
        }
      }
    }

    .avater-col {
      // position: relative;
    }

    .avater {
      display: flex;
      //align-items: center;
    }

    .avater-img {
      width: 80px;
      height: 80px;
      border: 1px solid #495778;
      border-radius: 8px;
      background: #222631;
      display: flex;
      justify-content: center;
      align-items: center;
      position: relative;
      &.normal {
        cursor: pointer;
        &:hover {
          border-color: #147BF4;
          .img-cover {
            display: block;
          }
        }
      }
      .img-cover {
        position: absolute;
        top: -10px;
        right: -10px;
        width: 20px;
        height: 20px;
        display: none;
        background: #495778;
        border-radius: 50%;
        cursor: pointer;
        text-align: center;
        .icon-item {
          width: 14px;
          height: 14px;
          vertical-align: 0.105em;
        }
      }
    }

    .avater-word {
      margin-left: 10px;
      padding: 2px;
      display: flex;
      color: #a8a8a8;
    }
  }

  .custom-tree-node {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 14px;
  }

  .node-btns {
    font-size: 16px;

    .btn-icon {
      padding: 3px 3px;
    }
  }

  .dialog-wrapper {
    height: 100%;
  }

  .dashBoard-table {
    margin-left: 24px;
    margin-right: 24px;
    flex: 1;
    overflow: auto;
  }
}
</style>