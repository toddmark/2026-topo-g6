<template>
  <div class="container menu-container">
    <left-right-template :leftWidth="260" height="100%">
      <div class="leftsideBody" slot="leftside">
        <div class="search-wrapper">
          <hite-input
            placeholder="关键字查询"
            v-model="filterText"
            class="search-input"
          >
            <div class="search-suffix" slot="suffix">
              <i
                class="iconfont"
                style="
                  width: 14px;
                  height: 14px;
                  opacity: 0.6;
                  filter: alpha(opacity=60);
                "
                :style="$$theme == 'dark' ? 'color: #FFFFFF' : 'color: #8C8C8C'"
                >&#xe683;</i
              >
            </div>
          </hite-input>
          <div
            class="btn-wrapper"
            :class="{ disabled: !unsave && !hasNewOrg && !hasDeleteOrg }"
            title="保存"
            v-if="!isReadonly && visible"
            @click="saveMenu"
          >
            <i
              class="iconfont"
              style="width: 16px; height: 16px"
              :style="$$theme == 'dark' ? 'color: #C7D0E5' : 'color: #39ADFF'"
              >&#xe67f;</i
            >
          </div>
          <div
            class="btn-wrapper"
            title="编辑"
            v-if="isReadonly && visible && $hasPermission('sso:menu:edit')"
            @click="canEditor"
          >
            <i
              class="iconfont"
              style="width: 16px; height: 16px"
              :style="$$theme == 'dark' ? 'color: #C7D0E5' : 'color: #39ADFF'"
              >&#xe68a;</i
            >
          </div>
          <div
            class="btn-wrapper"
            title="返回"
            v-else-if="!isReadonly && visible"
            @click="exitEditing"
          >
            <i
              class="iconfont"
              style="font-size: 16px; width: 16px; height: 16px"
              :style="$$theme == 'dark' ? 'color: #C7D0E5' : 'color: #39ADFF'"
              >&#xe68f;</i
            >
          </div>
          <!-- <div class="btn-wrapper" title="刷新" v-else-if="!isReadonly && visible" @click="refresh">
            <i class="iconfont" style="width: 16px; height: 16px;" :style="$$theme == 'dark'? 'color: #C7D0E5': 'color: #39ADFF'">&#xe680;</i>
          </div> -->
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
            :filter-node-method="
              (value, data, node) =>
                this.$filterNode(value, data, node, defaultProps.label)
            "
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
            :filter-node-method="
              (value, data, node) =>
                this.$filterNode(value, data, node, defaultProps.label)
            "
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
            :rules="isReadonly ? null : rules"
            label-position="right"
            label-width="120px"
            ref="form"
            class="content-form"
          >
            <hite-collapse>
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
                            :placeholder="isReadonly ? '' : '请输入'"
                          ></hite-input>
                        </hite-form-item>
                      </hite-row>
                      <hite-row>
                        <hite-form-item label="菜单名称" prop="title">
                          <hite-input
                            v-model="form.title"
                            maxlength="20"
                            :readonly="isReadonly"
                            :placeholder="isReadonly ? '' : '请输入'"
                          ></hite-input>
                        </hite-form-item>
                      </hite-row>
                    </hite-col>
                    <hite-col :span="12" class="avater-col">
                      <hite-row>
                        <hite-form-item label="菜单图标">
                          <div class="avater">
                            <img-setting
                              ref="imgSetting"
                              v-model="form.icon"
                              category="menu.system"
                              :imgSize="24"
                              :disabled="isReadonly"
                              :acceptList="['.svg']"
                            >
                              <template #blank>
                                <i class="iconfont iconfont-add">&#xe623;</i>
                              </template>
                            </img-setting>
                            <div
                              class="avater-word"
                              v-if="!isReadonly"
                            >
                              <span
                                >(请上传透明背景的svg图片,尺寸16*16像素)</span
                              >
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
                        :placeholder="isReadonly ? '' : '请输入'"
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
                          :disabled="isReadonly && $hasPermission('sso:menu:edit') || form.flag == '0'"
                          v-model="form.type"
                          :enum="'sso_menu_type'"
                          :placeholder="isReadonly ? '' : '请选择'"
                          @change="menuTypeChange"
                        ></hite-select>
                      </hite-form-item>
                    </hite-col>
                    <hite-col :span="12">
                      <hite-form-item
                        label="表单"
                        v-if="form.type === 'form'"
                        prop="parameters.form"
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
                          class="dash-board-ipt"
                          :value="dashboardLabel"
                          readonly="readonly"
                          placeholder="请选择"
                          v-else
                        >
                          <div
                            class="append-icon"
                            slot="append"
                            @click="openDashBoard"
                          >
                            <i
                              class="iconfont"
                              style="font-size: 16px; color: #39adff"
                              >&#xe693;</i
                            >
                          </div>
                        </hite-input>
                      </hite-form-item>
                    </hite-col>
                    <hite-col
                      v-if="form.type === 'outer'"
                      key="path"
                      :span="12"
                    >
                      <hite-form-item label="访问路径" prop="path">
                        <hite-input
                          v-model="form.path"
                          :placeholder="isReadonly ? '' : '请输入'"
                          :readonly="isReadonly"
                          :maxlength="2000"
                        >
                          <div
                            class="append-icon"
                            slot="append"
                            @click="toReviewPATH"
                          >
                            <svg-icon
                              icon-class="eye-open"
                              style="width: 16px; height: 16px"
                              class-name="eye-open"
                            />
                          </div>
                        </hite-input>
                      </hite-form-item>
                    </hite-col>
                    <hite-col
                      v-if="form.type === 'outer'"
                      key="enableOpenTab"
                      :span="12"
                    >
                      <hite-form-item
                        label="是否打开标签页"
                        prop="parameters.enableOpenTab"
                      >
                        <hite-checkbox
                          class="enable-open-tab"
                          v-model="form.parameters.enableOpenTab"
                          :disabled="isReadonly"
                        ></hite-checkbox>
                      </hite-form-item>
                    </hite-col>

                    <hite-col :span="24" v-if="form.type === 'carousel'">
                      <hite-form-item label="轮播页签" required>
                        <div class="a-wrapper" v-if="!isReadonly">
                          <a
                            @click="addTabs"
                            style="margin-left: 12px; color: #39adff"
                          >
                            <span style="margin-left: 4px">新增</span></a
                          >
                        </div>
                        <hite-static-table
                          ref="indicatorItemTable"
                          :value="carouselTabs"
                          :config="
                            isReadonly
                              ? carouselTabsReadonlyConfig
                              : carouselTabsConfig
                          "
                        >
                          <template v-slot:row="scope">
                            <hite-radio-group
                              v-if="scope.column.name === 'type'"
                              v-model="scope.row.type"
                              :disabled="isReadonly"
                            >
                              <el-radio label="page">菜单</el-radio>
                              <el-radio label="topo">拓扑图</el-radio>
                            </hite-radio-group>
                            <div v-if="scope.column.name == 'title'">
                              <span v-if="isReadonly">{{
                                scope.row.title
                              }}</span>
                              <hite-input
                                v-model="scope.row.title"
                                :maxLength="15"
                                v-else
                              />
                            </div>
                            <div v-if="scope.column.name == 'content'">
                              <el-cascader
                                v-show="scope.row.type === 'page'"
                                v-model="scope.row.value"
                                :options="carouselOptions"
                                :disabled="isReadonly"
                                @visible-change="carouselOptionsVisibleChange"
                              ></el-cascader>
                              <el-cascader
                                v-show="scope.row.type === 'topo'"
                                v-model="scope.row.value"
                                :options="carouselTopoTree"
                                :disabled="isReadonly"
                              ></el-cascader>
                            </div>
                          </template>
                        </hite-static-table>
                      </hite-form-item>
                    </hite-col>

                    <hite-col :span="12" v-if="form.type === 'carousel'">
                      <hite-form-item label="轮播间隔(秒)">
                        <el-input-number
                          controls-position="right"
                          v-model="form.parameters.carouselInterval"
                          :min="1"
                          :max="60"
                          :disabled="isReadonly"
                        />
                      </hite-form-item>
                    </hite-col>
                  </hite-row>
                </main>
              </hite-collapse-item>
              <hite-collapse-item v-if="form.flag === '1'" title="角色信息" name="3">
                <main class="content">
                  <hite-form-item label="角色" prop="roleIds">
                    <role-select-table
                      v-if="roleTableLoaded"
                      v-model="form.roleIds"
                      :disabled="isReadonly"
                      @change="roleChangeHandle"
                    />
                  </hite-form-item>
                </main>
              </hite-collapse-item>
            </hite-collapse>
          </hite-form>
        </section>
      </div>
    </left-right-template>
    <hite-dialog
      title="仪表盘"
      :visible.sync="dialogDashBoardVisible"
      width="80%"
      height="80%"
      @close="dialogDashBoardVisible = false"
    >
      <div class="dialog-wrapper">
        <div class="dialog-table">
          <hite-main-table
            ref="dashBoardTable"
            v-model="dashboardTableConfig"
            :page="dashboardPage"
            @load="getDashboardList"
            v-if="dialogDashBoardVisible"
          >
          </hite-main-table>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="dialogDashBoardVisible = false"
          >取消</hite-button
        >
        <hite-button @click="confirmDashBoard">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog
      title="预览"
      class="systemSetting-menu-preview-dialog"
      :visible.sync="dialogReviewVisible"
      width="80%"
      height="80%"
      @close="dialogReviewVisible = false"
    >
      <div class="dialog-wrapper">
        <div class="dialog-table">
          <iframe :src="iframeSrc" style="height: 100%; width: 100%" />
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
      @close="dialogDel"
    >
      <hite-form
        :model="tempForm"
        :rules="addRules"
        label-position="right"
        label-width="120px"
        ref="addForm"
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
        <hite-button type="default" @click="dialogDel()">取消</hite-button>
        <hite-button @click="dialogAdd">保存</hite-button>
      </div>
    </hite-dialog>
    <!-- <hite-beeper type="websocket" topics="menu" @beep="getData"></hite-beeper> -->
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss">
.menu-container {
  .search-wrapper {
    display: flex;
    align-items: center;

    .search-input {
      flex-grow: 1;
      width: 0;
    }

    .btn-wrapper {
      width: 32px;
      height: 32px;
      text-align: center;
      line-height: 32px;
      border: 1px solid var(--basic-border-color);
      background: rgba(199, 208, 229, 0.1);
      border-radius: 4px 4px 4px 4px;
      margin-left: 8px;
      cursor: pointer;
      &.disabled {
        opacity: 0.6;
        cursor: not-allowed;
        .iconfont {
          opacity: 0.6;
        }
      }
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

    .iconfont-add {
      color: #c7d0e5;
      font-size: 16px;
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
          border-color: #147bf4;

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

    .tree-node-label {
      display: inline-block;
      max-width: 160px;
      text-overflow: ellipsis;
      overflow: hidden;
    }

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

.systemSetting-menu-preview-dialog {
  .el-dialog {
    margin-top: 15vh !important;
    height: 70vh;
    min-height: 600px;
    display: flex;
    flex-direction: column;
  }
  .el-dialog__body {
    flex: 1;
    .dialog-wrapper {
      height: 100%;
      .dialog-table {
        height: 100%;
      }
    }
  }
}
</style>
<style lang="scss" scoped>
::v-deep {
  .img-cover-box {
    .img-container {
      border: 1px solid #55617d;
      border-radius: 8px;
      background: #ffffff;
      overflow: hidden;
    }
    .img-noImg {
      overflow: hidden;
    }
    img {
      color: var(--basic-font-color);
      transform: translateX(-200px);
      filter: drop-shadow(rgb(38, 38, 38) 200px 0px);
    }
  }
}
.enable-open-tab {
  line-height: 32px;
}
.dash-board-ipt {
  ::v-deep {
    .el-input__inner[readonly] {
      color: var(--basic-font-color);
      background: var(--input-bg-color);
      border: 1px solid var(--basic-border-color);
    }
    .el-input-group__append {
      color: var(--basic-font-color);
      background: var(--input-bg-color);
      border-color: var(--basic-border-color);
    }
  }
}
</style>
