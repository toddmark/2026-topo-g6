<template>
  <div class="container menu-container">
    <left-right-template
      :leftWidth="260"
      height="100%"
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
          <div class="btn-wrapper" title="保存" v-if="!isReadonly && visible" @click="saveMenu">
            <svg-icon
              icon-class="save-white"
              style="width: 16px; height: 16px"
              class-name="save-white"
            />
          </div>
          <div class="btn-wrapper" title="编辑" v-if="isReadonly && visible" @click="canEditor">
            <svg-icon
              icon-class="white-edit"
              style="width: 16px; height: 16px"
              class-name="white-edit"
            />
          </div>
          <div class="btn-wrapper" title="刷新" v-else-if="!isReadonly && visible" @click="getData">
            <svg-icon
              icon-class="refresh-white"
              style="width: 16px; height: 16px"
              class-name="refresh-white"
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
            :allow-drag="allowDrag"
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
            :rules="isReadonly? null: rules"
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
                      <hite-form-item label="界面类型">
                        <hite-select
                          v-model="form.type"
                          :enum="'sso_menu_type'"
                          :placeholder="isReadonly? '': '请选择'"
                          :disabled="isReadonly || form.name === 'overview'"
                          @change="menuTypeChange"
                        ></hite-select>
                      </hite-form-item>
                    </hite-col>
                    <hite-col :span="12">                
                      <hite-form-item label="表单"
                        v-if="form.type === 'form'"
                      >
                        <form-select
                          v-model="form.parameters.form"
                        ></form-select>
                      </hite-form-item>
                    </hite-col>
                    <hite-col :span="12">
                      <hite-form-item
                        label="仪表盘"
                        prop="parameters.props.dashboardName"
                        v-if="form.type === 'dashboard'"
                      >
                        <hite-input
                          v-model="form.parameters.props.dashboardName"
                          type="hidden"
                          v-show="false"
                        />
                        <hite-input
                          :value="dashboardLabel"
                          readonly="readonly"
                          v-if="isReadonly"
                        >
                        </hite-input>
                        <hite-input
                          :value="dashboardLabel"
                          readonly="readonly"
                          placeholder="请选择"
                          v-else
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
                    </hite-col>
                    <hite-col :span="12">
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
                    </hite-col>
                  </hite-row>
                </main>
              </hite-collapse-item>
              <hite-collapse-item title="权限信息" name="3">
                <main class="content">
                </main>
              </hite-collapse-item>
            </hite-collapse>
          </hite-form>
        </section>
      </div>
    </left-right-template>
    <hite-dialog title="仪表盘" :visible.sync="dialogDashBoardVisible" @close="dialogDashBoardVisible = false" width="80%" height="80%" destroy-on-close>
      <div class="dialog-wrapper">
        <div class="dialog-table">
          <hite-main-table ref="dashBoardTable" v-model="dashboardTableConfig" :page="dashboardPage" @load="getDashboardList">
          </hite-main-table>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="dialogDashBoardVisible = false">取消</hite-button>
        <hite-button type="primary" @click="confirmDashBoard">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog
      title="预览"
      :visible.sync="dialogReviewVisible"
      destroy-on-close
      width="80%"
      height="80%"
      @close="dialogReviewVisible = false"
    >
      <div class="dialog-wrapper">
        <div class="dialog-table">
          <iframe :src="form.path" style="height: 100%; width: 100%" />
        </div>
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
        :model="tempForm"
        :rules="rules"
        label-position="right"
        label-width="120px"
        ref="form1"
        class="dialog-form"
      >
        <hite-form-item label="菜单标识" prop="name">
          <hite-input
            v-model="tempForm.name"
            maxlength="50"
            placeholder="请输入"
          ></hite-input>
        </hite-form-item>
        <hite-form-item label="菜单名称" prop="title">
          <hite-input
            v-model="tempForm.title"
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
    <hite-beeper v-show="false" type="websocket" topics="menu"
      @beep="getData"></hite-beeper>
  </div>
</template>

<script src="./index.js">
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
      cursor: pointer;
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
    .node-btns {
      display: flex;
      align-items: center;
      visibility: hidden;
    }
    &:hover {
      .node-btns {
        visibility: visible;
      }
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
