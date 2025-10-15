<template>
  <div class="container org-container">
    <left-right-template :leftWidth="260" height="100%">
      <div class="leftsideBody" slot="leftside">
        <div class="search-wrapper">
          <hite-input placeholder="关键字查询" v-model="filterText" class="search-input">
            <div class="search-suffix" slot="suffix">
              <i class="iconfont" style="width: 14px; height: 14px; opacity: 0.6; filter: alpha(opacity=60);" :style=" $$theme == 'dark'? 'color: #FFFFFF': 'color: #8C8C8C'">&#xe683;</i>
            </div>
          </hite-input>
<!--          <template v-if="visible">
            <template v-if="edite">
              <div class="btn-wrapper" :class="{disabled: (!unsave && !hasNewOrg && !hasDelOrg) }" title="保存" @click="saveOrgTree">
                <i class="iconfont" style="width: 16px; height: 16px;" :style="$$theme == 'dark'? 'color: #C7D0E5': 'color: #39ADFF'">&#xe67f;</i>
              </div>
              <div class="btn-wrapper" title="返回" @click="exitEditing">
                <i class="iconfont" style="font-size: 16px;width: 16px; height: 16px;"
                  :style="$$theme == 'dark' ? 'color: #C7D0E5' : 'color: #39ADFF'">&#xe68f;</i>
              </div>
            </template>
            <template v-else>
              <div class="btn-wrapper" title="编辑" v-if="$hasPermission('sso:department:save')" @click="canEditor">
                <i class="iconfont" style="width: 16px; height: 16px;" :style="$$theme == 'dark'? 'color: #C7D0E5': 'color: #39ADFF'">&#xe68a;</i>
              </div>
            </template>
          </template>-->
        </div>
        <div class="left-flexible-wrapper">
          <hite-tree
            class="filter-tree"
            :data="treeData"
            :props="defaultProps"
            :highlight-current="true"
            :expand-on-click-node="false"
            :draggable="edite"
            :allow-drag="allowDrag"
            :allow-drop="allowDrop"
            node-key="id"
            default-expand-all
            :filter-node-method="(value, data, node) => this.$filterNode(value, data, node, defaultProps.label)"
            @node-click="getOrgInfo"
            :render-content="renderContent"
            ref="tree">
          </hite-tree>
        </div>

      </div>
      <div class="rightSideTop" slot="rightsidetop">

      </div>
      <div class="rightsideCollapseBody" slot="rightside">
        <div class="btns-wrapper">
          <template v-if="visible">
            <template v-if="edite">
              <hite-button key="save" permission="sso:department:save" @click="saveOrgTree">保存</hite-button>
              <hite-button @click="exitEditing">返回</hite-button>
            </template>
            <template v-else>
              <hite-button key="edit" @click="canEditor">编辑</hite-button>
              <upload-excel
                v-permission="['sso:department:save']"
                key="import"
                class="import-btn"
                :onSuccess="importSuccess"
                btnText="导入"
              >
                <hite-button :loading="importBtnLoading">导入</hite-button>
              </upload-excel>
              <hite-button
                key="export"
                permission="sso:department:save"
                class="export-btn"
                @click="exportResource"
                :loading="exportResourceLoading"
              >导出</hite-button
              >
            </template>
          </template>
        </div>
        <section class="right-flexible-wrapper">
          <hite-form :model="form" :rules="edite? rules: null" label-position="right" label-width="120px" ref="form" class="content-form">
            <hite-collapse>
              <hite-collapse-item :title="toAdd? '新建组织': '基本信息'" name="1">
                <main class="content">
                  <el-row>
                    <el-col :span="12">
                      <hite-form-item label="组织"  prop="name">
                        <hite-input v-model="form.name" :placeholder="edite? '请输入':''" :readonly="!edite" maxlength="20"></hite-input>
                      </hite-form-item>
                    </el-col>
                    <el-col :span="12">
                      <hite-form-item label="负责人">
                        <hite-input v-model="form.userName" readonly="readonly" :placeholder="edite? '请选择':''">
                          <div class="append-icon" slot="append" v-if="edite" @click="openPersonDialog">
                            <i class="iconfont" style="font-size: 16px; color: #39ADFF;">&#xe693;</i>
                          </div>
                        </hite-input>
                        <input v-model="form.userId" type="hidden" />
                      </hite-form-item>
                    </el-col>
                  </el-row>
                  <el-row v-if="form.parentId != null">
                    <el-col :span="12">
                      <hite-form-item label="组织分类" prop="category">
                        <hite-select v-model="form.category" enum="sso_org_type" :disabled="!edite" :placeholder="edite? '请选择':''"></hite-select>
                      </hite-form-item>
                    </el-col>
                  </el-row>
                  <el-row>
                    <el-col :span="24">
                      <hite-form-item label="描述">
                        <hite-input
                          type="textarea"
                          :rows="2"
                          :placeholder="edite? '请输入':''"
                          v-model="form.description"
                          :readonly="!edite">
                        </hite-input>
                      </hite-form-item>
                    </el-col>
                  </el-row>
                </main>
              </hite-collapse-item>
              <hite-collapse-item v-if="form.parentId == null" title="平台信息" name="2">
                <main class="content">
                  <el-row>
                    <el-col :span="12">
                      <hite-form-item label="主界面系统名称"  prop="systemName">
                        <hite-input v-model="form.systemName" :placeholder="edite ? '请输入': ''" :readonly="!edite"></hite-input>
                      </hite-form-item>
                    </el-col>
                    <el-col :span="12">
                      <hite-form-item label="浏览器名称"  prop="systemTitle">
                        <hite-input v-model="form.systemTitle" :placeholder="edite ? '请输入': ''" :readonly="!edite"></hite-input>
                      </hite-form-item>
                    </el-col>
                  </el-row>
                  <el-row>
                    <el-col :span="12">
                      <hite-form-item label="登录页系统名称"  prop="systemTitle">
                        <hite-input v-model="form.loginName" :placeholder="edite ? '请输入': ''" :readonly="!edite"></hite-input>
                      </hite-form-item>
                    </el-col>
                  </el-row>
                  <el-row>
                    <el-col :span="12">
                      <hite-form-item class="form-item-logo" label="系统LOGO" prop="systemLogo">
                        <div class="avater">
                          <img-setting ref="systemLogoImgSetting" v-model="form.systemLogo" category="product.logo" auto-commit :imgSize="24" :disabled="!edite">
                            <template #blank>
                              <i class="iconfont iconfont-add">&#xe623;</i>
                            </template>
                          </img-setting>
                          <div class="avater-word" v-if="edite">
                            <span>建议大小：40x40</span>
                          </div>
                        </div>
                      </hite-form-item>
                    </el-col>
                    <el-col :span="12">
                      <hite-form-item class="form-item-logo" label="浏览器LOGO" prop="systemFavicon">
                        <div class="avater">
                          <img-setting ref="systemFaviconImgSetting" v-model="form.systemFavicon" :acceptList="['.ico']" category="product.favicon" auto-commit :imgSize="24" :disabled="!edite">
                            <template #blank>
                              <i class="iconfont iconfont-add">&#xe623;</i>
                            </template>
                          </img-setting>
                          <div class="avater-word" v-if="edite">
                            <span>建议大小：32x32，仅支持ico格式</span>
                          </div>
                        </div>
                      </hite-form-item>
                    </el-col>
                  </el-row>
                  <el-row>
                    <el-col :span="24">
                      <hite-form-item label="版权名称" prop="systemAuthorization">
                        <hite-input v-model="form.systemAuthorization" :placeholder="edite ? '请输入': ''" :readonly="!edite" :maxlength="500"></hite-input>
                      </hite-form-item>
                    </el-col>
                    <el-col :span="24">
                      <hite-form-item label="" prop="tip">
                        <div class="avater-word" style="margin-left: 0;">适用于登录页和关于页显示</div>
                      </hite-form-item>
                    </el-col>
                  </el-row>
                </main>
              </hite-collapse-item>
            </hite-collapse>
          </hite-form>
        </section>
      </div>
    </left-right-template>
    <hite-dialog class="org-person-dialog" title="负责人" :visible.sync="dialogPersonVisible" width="1275px" height="80%" @close="dialogPersonVisible = false">
      <div class="dialog-wrapper">
        <div class="dialog-table">
          <hite-main-table ref="table" v-model="tableConfig" :page="page" @load="getPersonList">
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
        <hite-button type="default" @click="dialogPersonVisible = false">取消</hite-button>
        <hite-button @click="confirmAccount">确定</hite-button>
      </div>
    </hite-dialog>
    <import-dialog
      v-if="importDialogConfig.visible"
      :visible="importDialogConfig.visible"
      :tableConfig="importDialogConfig.tableConfig"
      :list="importDialogConfig.list"
      @close="closeImportDialog"
    ></import-dialog>
    <hite-beeper type="websocket" topics="department_change" @beep="refreshOrgTree"></hite-beeper>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss">
  .org-container {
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
        background: rgba(199,208,229,0.1);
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

    .text {
      font-size: 14px;
    }
    .item {
      margin-bottom: 18px;
    }
    .box-card {
      width: 100px;
    }
  }

  .org-person-dialog {
    .dialog-wrapper {
      height: 100%;
      display: flex;
      flex-direction: column;
    }
  }

</style>
<style lang="scss" scoped>
  .btns-wrapper {
    margin-bottom: 12px;
    .import-btn {
      margin: 0 8px;
    }
  }
  ::v-deep {
    .el-tree-node__content {
      width: 100%;
    }

    .custom-tree-node {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 14px;
      overflow: hidden;

      .label-icon {
        flex: 1;
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
      }
      .node-btns {
        display: none;
        align-items: center;
      }
      &:hover {
        .node-btns {
          display: flex;
        }
      }
    }
  }
  .avater {
    display: flex;
  }

  .iconfont-add {
    color: #C7D0E5;
    font-size: 16px;
  }

  .avater-word {
    font-size: 14px;
    margin-left: 8px;
    display: flex;
    color: #8C8C8C;
    line-height: 22px;
  }

  ::v-deep {
    .rightsideCollapseBody .right-flexible-wrapper .content {
      padding-top: 16px;
    }

    .img-cover-box {
      width: 80px !important;
      height: 80px !important;
    }

    .img-noImg {
      border-color: var(--basic-border-color);
    }

    .form-item-logo {
      margin-top: 7px;
    }
  }
</style>
