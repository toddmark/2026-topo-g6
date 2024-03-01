<template>
  <div class="container model-manager">
    <el-tabs v-model="selectedTabName" @tab-click="handleTabClick">
      <el-tab-pane v-for="tab in tabs" :label="tab.label" :name="tab.name" :key="tab.name">
        <span class="label__customize" slot="label">{{ tab.label }}</span>
      </el-tab-pane>
    </el-tabs>
    <left-right-template :leftWidth="260" height="100%">
      <div class="leftsideBody" slot="leftside">
        <div class="search-wrapper">
          <hite-input placeholder="关键字查询" v-model="filterText" class="search-input">
            <div class="search-suffix" slot="suffix">
              <i class="iconfont" style="width: 14px; height: 14px; opacity: 0.6; filter: alpha(opacity=60);"
                :style="$$theme == 'dark' ? 'color: #FFFFFF' : 'color: #8C8C8C'">&#xe683;</i>
            </div>
          </hite-input>
          <div class="btn-wrapper" title="新增" @click="openBrandDialogToAdd">
            <i class="iconfont" style="width: 16px; height: 16px;"
              :style="$$theme == 'dark' ? 'color: #C7D0E5' : 'color: #39ADFF'">&#xe623;</i>
          </div>
        </div>
        <div class="tree-wrapper">
          <hite-tree class="filter-tree" :data="treeData" :props="defaultProps" :highlight-current="true"
            :expand-on-click-node="false" node-key="id" default-expand-all
            :filter-node-method="(value, data, node) => this.$filterNode(value, data, node, defaultProps.label)"
            :render-content="renderContent" @current-change="handleNodeClick" ref="tree">
          </hite-tree>
        </div>
      </div>
      <div class="rightsideBody" slot="rightside">
        <div class="right-flexible-wrapper">
          <hite-main-table ref="table" v-model="tableConfig" :page="page" @load="getTableData" :immediate="false">
            <template #headers>
              <hite-button key="add" @click="openModelDialogToAdd">新增</hite-button>
              <hite-button key="delete" @click="batchDeleteModel">删除</hite-button>
            </template>
            <template slot-scope="scope" slot="row">
              <div v-if="scope.column.name === 'shebeitubiao'" class="device-pic-container">
                <el-image class="preview-image" :src="__getImgSrc(scope.row.shebeitubiao)"
                  :preview-src-list="[__getImgSrc(scope.row.shebeitubiao)]">
                </el-image>
              </div>
              <div v-if="scope.column.name === 'shebeibeiban'" class="device-pic-container">
                <el-image class="preview-image" :src="__getImgSrc(scope.row.shebeibeiban)"
                  :preview-src-list="[__getImgSrc(scope.row.shebeibeiban)]">
                </el-image>
              </div>
            </template>
          </hite-main-table>
        </div>
      </div>
    </left-right-template>
    <!-- 新增时提示必填项 -->
    <hite-dialog class="common-dialog" :title="brandDialogTitle" :visible.sync="brandDialogVisible" width="650px"
      @close="closeBrandDialog">
      <hite-form :model="brandForm" :rules="brandRules" label-position="right" label-width="80px" ref="brandForm"
        class="dialog-form">
        <hite-form-item label="名称" prop="brandLabel" key="brandLabel">
          <hite-input v-model="brandForm.brandLabel" :maxlength="50" placeholder="请输入"></hite-input>
        </hite-form-item>
      </hite-form>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeBrandDialog">取消</hite-button>
        <hite-button @click="saveBrandDialog" :loading="brandDialogLoading">保存</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog class="common-dialog" :title="modelDialogTitle" :visible.sync="modelDialogVisible" width="650px"
      @close="closeModelDialog">
      <div class="dialog-wrapper" v-loading="modelDialogLoading">
        <hite-form :model="modelForm" :rules="modelRules" label-position="right" label-width="65px" ref="modelForm"
          class="model-dialog-form">
          <div class="model-form-content">
            <div class="model-form-left">
              <hite-row>
                <hite-col :span="24">
                  <hite-form-item label="资源类型" key="ziyuanleixing">
                    <hite-input :value="ziyuanleixingCN" :maxlength="50" placeholder="" disabled></hite-input>
                  </hite-form-item>
                </hite-col>
                <hite-col :span="24">
                  <hite-form-item label="厂商" key="changshang">
                    <hite-input :value="changshangCN" :maxlength="50" placeholder="" disabled></hite-input>
                  </hite-form-item>
                </hite-col>
                <hite-col :span="24">
                  <hite-form-item label="型号" prop="xinghao" key="xinghao">
                    <hite-input v-model="modelForm.xinghao" :maxlength="50" placeholder="请输入"></hite-input>
                  </hite-form-item>
                </hite-col>
                <hite-col :span="24">
                  <hite-form-item label="OID" prop="ouaidi" key="ouaidi">
                    <hite-input v-model="modelForm.ouaidi" :maxlength="50" placeholder="请输入"></hite-input>
                  </hite-form-item>
                </hite-col>
                <hite-col :span="24">
                  <hite-form-item label="系列" prop="xilie" key="xilie">
                    <hite-select v-model="modelForm.xilie" filterable allow-create default-first-option placeholder="请选择"
                      :options="xilieOptions">
                    </hite-select>
                  </hite-form-item>
                </hite-col>
              </hite-row>
            </div>
            <div class="model-form-right">
              <hite-col :span="24">
                <hite-form-item label="设备图标" prop="shebeitubiao" key="shebeitubiao">
                  <img-setting v-model="modelForm.shebeitubiao" auto-commit :imgSize="24">
                    <template #blank>
                      <i class="iconfont iconfont-add">&#xe623;</i>
                    </template>
                  </img-setting>
                </hite-form-item>
              </hite-col>
              <hite-col :span="24">
                <hite-form-item label="设备背板" prop="shebeibeiban" key="shebeibeiban">
                  <img-setting v-model="modelForm.shebeibeiban" auto-commit :imgSize="24">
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
      <div slot="footer" class="dialog-footer" v-loading="modelDialogLoading" element-loading-text=" "
        element-loading-spinner=" ">
        <hite-button type="default" @click="closeModelDialog">取消</hite-button>
        <hite-button @click="saveModelDialog" :loading="modelDialogCfmLoading">保存</hite-button>
      </div>
    </hite-dialog>
  </div>
</template>
<script src="./index.js">
</script>
<style lang="scss" scoped>
.model-manager {
  font-size: 14px;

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
  .el-tabs.el-tabs--top {
    .el-tabs__header {
      margin-bottom: 0;

      .el-tabs__item {
        height: 36px;
        line-height: 36px;
        padding: 0;

        .label__customize {
          display: inline-block;
          padding: 0 16px;
          font-weight: 400 !important;
        }
      }
    }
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