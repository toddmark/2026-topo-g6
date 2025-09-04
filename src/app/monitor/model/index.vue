<template>
  <div class="container model-manager">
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
          <!-- <div class="btn-wrapper" title="新增" @click="openBrandDialogToAdd">
            <i class="iconfont" style="width: 16px; height: 16px;"
              :style="$$theme == 'dark' ? 'color: #C7D0E5' : 'color: #39ADFF'">&#xe623;</i>
          </div> -->
        </div>
        <div class="left-flexible-wrapper">
          <hite-tree
            class="filter-tree"
            :data="treeData"
            :props="defaultProps"
            :highlight-current="true"
            :expand-on-click-node="false"
            node-key="name"
            default-expand-all
            :filter-node-method="
              (value, data, node) =>
                this.$filterNode(value, data, node, defaultProps.label)
            "
            :render-content="renderContent"
            @current-change="handleNodeClick"
            ref="tree"
          >
          </hite-tree>
        </div>
      </div>
      <div class="rightsideBody" slot="rightside">
        <div class="right-flexible-wrapper">
          <hite-main-table
            ref="table"
            v-model="tableConfig"
            :page="page"
            @load="getTableData"
            :immediate="false"
          >
            <template #headers>
              <hite-button key="add" @click="openModelDialogToAdd"
                >新增</hite-button
              >
              <hite-button key="delete" @click="batchDeleteModel"
                >删除</hite-button
              >
            </template>
            <template slot-scope="scope" slot="row">
              <div
                v-if="scope.column.name === 'icon' && scope.row.icon"
                class="device-pic-container"
              >
                <el-image
                  class="preview-image"
                  :src="$getUrlByCode(scope.row.icon)"
                  :preview-src-list="[$getUrlByCode(scope.row.icon)]"
                >
                  <div slot="placeholder"></div>
                </el-image>
              </div>
              <div
                v-if="
                  scope.column.name === 'backplaneIcon' &&
                  scope.row.backplaneIcon
                "
                class="device-pic-container"
              >
                <el-image
                  class="preview-image"
                  :src="$getUrlByCode(scope.row.backplaneIcon)"
                  :preview-src-list="[$getUrlByCode(scope.row.backplaneIcon)]"
                >
                  <div slot="placeholder"></div>
                </el-image>
              </div>
            </template>
          </hite-main-table>
        </div>
      </div>
    </left-right-template>
    <!-- 新增时提示必填项 -->
    <hite-dialog
      class="common-dialog"
      :title="brandDialogTitle"
      :visible.sync="brandDialogVisible"
      width="650px"
      @close="closeBrandDialog"
    >
      <hite-form
        :model="brandForm"
        :rules="brandRules"
        label-position="right"
        label-width="80px"
        ref="brandForm"
        class="dialog-form"
      >
        <hite-form-item label="名称" prop="brandLabel" key="brandLabel">
          <hite-input
            v-model="brandForm.brandLabel"
            :maxlength="50"
            placeholder="请输入"
          ></hite-input>
        </hite-form-item>
      </hite-form>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeBrandDialog">取消</hite-button>
        <hite-button @click="saveBrandDialog" :loading="brandDialogLoading"
          >保存</hite-button
        >
      </div>
    </hite-dialog>
    <hite-dialog
      class="common-dialog"
      :title="modelDialogTitle"
      :visible.sync="modelDialogVisible"
      width="650px"
      @close="closeModelDialog"
    >
      <div class="dialog-wrapper" v-loading="modelDialogLoading">
        <hite-form
          :model="modelForm"
          :rules="modelRules"
          label-position="right"
          label-width="65px"
          ref="modelForm"
          class="model-dialog-form"
        >
          <div class="model-form-content">
            <div class="model-form-left">
              <hite-row>
                <hite-col :span="24">
                  <hite-form-item label="资源类型" key="resourceLabel">
                    <hite-input
                      :value="resourceLabel"
                      :maxlength="50"
                      placeholder=""
                      disabled
                    ></hite-input>
                  </hite-form-item>
                </hite-col>
                <hite-col v-if="manufacturer" :span="24">
                  <hite-form-item label="厂商" key="manufacturer">
                    <hite-input
                      :value="manufacturer"
                      :maxlength="50"
                      placeholder=""
                      disabled
                    ></hite-input>
                  </hite-form-item>
                </hite-col>
                <hite-col :span="24">
                  <hite-form-item label="型号" prop="name" key="name">
                    <hite-input
                      v-model="modelForm.name"
                      :maxlength="50"
                      placeholder="请输入"
                      :disabled="ifEditMode"
                    ></hite-input>
                  </hite-form-item>
                </hite-col>
                <hite-col :span="24">
                  <hite-form-item label="OID" prop="oid" key="oid">
                    <hite-input
                      v-model="modelForm.oid"
                      :maxlength="50"
                      placeholder="请输入"
                    ></hite-input>
                  </hite-form-item>
                </hite-col>
                <hite-col :span="24">
                  <hite-form-item label="系列" prop="series" key="series">
                    <hite-select
                      v-model="modelForm.series"
                      filterable
                      allow-create
                      default-first-option
                      placeholder="请选择"
                      :options="seriesOptions"
                    >
                    </hite-select>
                  </hite-form-item>
                </hite-col>
              </hite-row>
            </div>
            <div class="model-form-right">
              <hite-col :span="24">
                <hite-form-item label="设备图标" prop="icon" key="icon">
                  <img-setting
                    v-model="modelForm.icon"
                    :category="metaCategory"
                    auto-commit
                    :imgSize="24"
                    :disabled="!modelForm.name"
                  >
                    <template #blank>
                      <i class="iconfont iconfont-add">&#xe623;</i>
                    </template>
                  </img-setting>
                </hite-form-item>
              </hite-col>
              <hite-col :span="24">
                <hite-form-item
                  label="设备背板"
                  prop="backplaneIcon"
                  key="backplaneIcon"
                >
                  <img-setting
                    v-model="modelForm.backplaneIcon"
                    :category="boardCategory"
                    auto-commit
                    :imgSize="24"
                    :disabled="!modelForm.name"
                  >
                    <template #blank>
                      <i class="iconfont iconfont-add">&#xe623;</i>
                    </template>
                  </img-setting>
                </hite-form-item>
              </hite-col>
            </div>
          </div>
        </hite-form>
      </div>
      <div
        slot="footer"
        class="dialog-footer"
        v-loading="modelDialogLoading"
        element-loading-text=" "
        element-loading-spinner=" "
      >
        <hite-button type="default" @click="closeModelDialog">取消</hite-button>
        <hite-button @click="saveModelDialog" :loading="modelDialogCfmLoading"
          >保存</hite-button
        >
      </div>
    </hite-dialog>
    <hite-beeper
      type="websocket"
      topics="monitor_resource_model"
      @beep="refresh"
    ></hite-beeper>
  </div>
</template>
<script src="./index.js"></script>
<style lang="scss" scoped>
.model-manager {
  font-size: 14px;

  .left-flexible-wrapper {
    .filter-tree {
      background-color: transparent;
    }
  }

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

    .btn-wrapper--save {
      .el-loading-spinner {
        top: 0;
        margin-top: 0;

        .circular {
          width: 14px;
          height: 14px;
        }
      }
    }
  }

  .right-flexible-wrapper {
    display: flex;
    flex-direction: column;

    .main-table-container {
      width: 100%;

      .device-pic-container {
        display: flex;
        align-items: center;
        padding: 4px 0;

        .preview-image {
          width: 40px;
          height: 40px;
        }
      }
    }
  }
}

::v-deep {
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

  .model-dialog-form {
    padding: 24px 31px 19px 24px;

    .model-form-content {
      display: flex;

      .model-form-left {
        .el-form-item {
          padding-right: 27px !important;
        }
      }

      .model-form-right {
        display: flex;
        flex-direction: column;
        justify-content: space-between;

        .el-form-item {
          padding-right: 0 !important;

          .img-noImg {
            border-color: var(--basic-border-color);
          }
        }
      }
    }
  }
}
</style>
