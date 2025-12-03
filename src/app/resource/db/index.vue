<template>
  <div class="container resource-container" v-loading="currentLoading">
    <left-right-template :leftWidth="260" height="100%">
      <div class="leftsideBody" slot="leftside">
        <div class="search-wrapper">
          <hite-input placeholder="关键字查询" v-model="filterText" class="search-input">
            <div class="search-suffix" slot="suffix">
              <i class="iconfont" style="width: 14px; height: 14px; opacity: 0.6; filter: alpha(opacity=60);" :style=" $$theme == 'dark'? 'color: #FFFFFF': 'color: #8C8C8C'">&#xe683;</i>
            </div>
          </hite-input>
          <div
            class="btn-wrapper"
            :title="hideZeroLeafNode ? '隐藏无数据节点' : '所有'"
            @click="showSwitchChange"
            slot="actions"
          >
            <i
              class="iconfont"
              style="width: 16px; height: 16px"
              :style="$$theme == 'dark' ? 'color: #C7D0E5' : 'color: #39ADFF'"
            >
              {{ hideZeroLeafNode ? "&#xe6e7;" : "&#xe6e6;" }}
            </i>
          </div>
        </div>
        <div class="left-flexible-wrapper">
          <el-tree ref="tree" class="filter-tree" :data="metaTree" :props="treeProps"
            :render-content="renderNode" :highlight-current="true"  :filter-node-method="(value, data, node) => this.$filterNode(value, data, node, treeProps.label)"
            :expand-on-click-node="false" node-key="name" default-expand-all @current-change="metaChange">
          </el-tree>
        </div>
      </div>
      <div class="rightsideBody" slot="rightside">
        <section class="right-flexible-wrapper">
          <div class="form-wrapper">
            <hite-main-table ref="table" v-if="tableLoaded" v-model="tableConfig" :page="page" @load="loadPage" :meta="current.name">
              <template #headers>
                <hite-button key="create" v-permission="$ifLikeAdministrator() || [`cmdb:resource:${current.name}:add`]" @click="addClick">新增</hite-button>
                <hite-button key="delete" v-permission="$ifLikeAdministrator() || [`cmdb:resource:${current.name}:del`]" @click="batchDelete">删除</hite-button>
                <hite-button key="refresh" v-if="hasDiscovery(current.name,true)" @click="openBatchResourceDiscovery(current.name)">刷新</hite-button>
              </template>
              <template #headers-right>
                <el-button
                  class="icon-button"
                  key="locate"
                  title="IP定位"
                  @click="openIpTableDialog"
                  ><i class="iconfont">&#xe6f6;</i></el-button
                >
                <el-button
                  v-permission="isShowChangeMetaBtn"
                  class="icon-button"
                  key="changeMeta"
                  title="切换类型"
                  @click="batchChangeMeta"
                  ><i class="iconfont">&#xe6bf;</i></el-button
                >
                <el-button
                  v-if="isShowUpdateIconBtn"
                  class="icon-button"
                  key="updateIcon"
                  title="编辑图标"
                  @click="openBatchUpdateIconDialog"
                  ><i class="iconfont">&#xe6fc;</i></el-button
                >
                <el-button
                  v-permission="showImportManagementInfoBtn"
                  class="icon-button"
                  key="importManagementInfo"
                  title="导入管理信息"
                  @click="openImportManagementInfoDialog"
                  ><i class="iconfont">&#xe6fa;</i></el-button
                >
                <upload-excel
                  v-permission="showImportBtn"
                  class="import-btn icon-button"
                  key="import"
                  :onSuccess="importSuccess"
                  btnText="导入"
                >
                  <el-button
                    class="import-icon-button"
                    title="导入"
                    :loading="importBtnLoading"
                    ><i v-if="!importBtnLoading" class="iconfont">&#xe6f9;</i></el-button
                  >
                </upload-excel>
                <el-button
                  v-if="showExport"
                  class="icon-button"
                  key="export"
                  title="导出"
                  :loading="exportResourceLoading"
                  @click="exportResource"
                  ><i v-if="!exportResourceLoading" class="iconfont"
                    >&#xe6fb;</i
                  ></el-button
                >
              </template>
              <template v-slot:row="data">
                <hite-enum
                  v-if="data.column.name === 'workingState'"
                  :class="getWorkingStateColor(data.row.workingState)"
                  :value="data.row.workingState"
                  :enum="data.column.parameters.enum"
                ></hite-enum>
                <template v-if="data.column.name == 'hostId'">
                  <hite-tooltip effect="dark" :content="data.row.hostLabel" placement="top">
                    <a @click="$toPage({name: 'resourceView', params:{meta: data.row.hostMetaClass, template: 'resource', id: data.row.hostId}})" class="report-name-cell" style="color:#18AFFF;" v-if="data.row.hostLabel != null && data.row.hostLabel !== ''">{{ data.row.hostLabel }}</a>
                    <span v-else>--</span>
                  </hite-tooltip>
                </template>
              </template>
            </hite-main-table>
          </div>
        </section>
      </div>
    </left-right-template>

    <discovery-dialog
      v-if="discovery.visible"
      :plan="discovery.plan"
      :mode="discovery.mode"
      @done="closeDiscovery"
      :disableItems="discovery.disableItems"
      :hideMap="discovery.hideMap"
    ></discovery-dialog>

    <change-meta-dialog
      v-if="changeMetaDialogConfig.visible"
      :visible="changeMetaDialogConfig.visible"
      :list="changeMetaDialogConfig.list"
      @close="closeChangeMetaDialog"
    />

    <hite-dialog :title="'选择资源类型'" :visible.sync="selectMetaAdd.visible" width="500px" height="50%" :append-to-body="false" @close="closeSelectMetaAdd">
      <div class="dialog-wrapper" :v-if="selectMetaAdd.visible">
        <hite-form label-width="100px"
          :model="selectMetaAdd"
          :rules="selectMetaAddRules"
          ref="selectMetaAddForm"
          class="dialog-form"
          >
          <hite-row>
            <hite-form-item label="资源类型" prop="meta">
              <meta-resource v-model="selectMetaAdd.meta" :root="current && current.name || 'Resource'" disabledAbstraction></meta-resource>
            </hite-form-item>
          </hite-row>
        </hite-form>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button  type="default" @click="closeSelectMetaAdd">取消</hite-button>
        <hite-button @click="confirmSelectMetaAdd">确认</hite-button>
      </div>
    </hite-dialog>
    <hite-beeper type="websocket" :topics="['meta_object_resource_create','meta_object_resource_delete']" @beep="debounceUtil.call(refreshAll)"></hite-beeper>
    <hite-beeper type="websocket" topics="meta_object_resource_change" @beep="debounceUtil.call(refreshPage)"></hite-beeper>
    <hite-beeper type="websocket" topics="meta_class" @beep="metaTreeChanges"></hite-beeper>
    <import-management-info-dialog
      v-if="importManagementInfoDialogConfig.visible"
      v-model="importManagementInfoDialogConfig.visible"
      :model="currentSearchModel"
      :resourceClass="current.name"
      @close="closeImportManagementInfoDialog"
    />
    <batch-update-icon-dialog
      v-if="batchUpdateIconDialogConfig.visible"
      :visible="batchUpdateIconDialogConfig.visible"
      :list="batchUpdateIconDialogConfig.list"
      @close="closeBatchUpdateIconDialog"
    />
    <result-dialog
      v-if="resultCfg.visible"
      key="resultDialog"
      :visible="resultCfg.visible"
      :id="resultCfg.id"
      :hideMap="discovery.hideMap"
      @close="closeResultDialog"
    ></result-dialog>
    <import-dialog
      v-if="importDialogConfig.visible"
      :dialog="importDialogConfig"
      :resourceClass="current.name"
      @close="closeImportDialog"
    ></import-dialog>
    <LinkRefresh mode="list" ref="linkRefresh" />
    <hite-dialog title="IP定位" :visible.sync="ipTableVisible" width="1200px" @close="closeIpTableDialog">
      <div class="dialog-wrapper">
        <div class="dialog-table" :style="{'padding-bottom': (!ipPage || ipPage.length == 0)? '10px': '0px'}">
          <div class="search-wrapper" style="display: flex; align-items: center; justify-content: flex-start;">
            <hite-ip-address
              v-model="ipFilter"
              style="width: 350px"
              @enter="getIpPage"
            />
            <hite-button @click="getIpPage" style="height: 32px; margin-left: 8px;">搜索</hite-button>
          </div>
          <hite-static-table
            ref="ipTable"
            :value="ipPageCopy.slice((ipTableConfig.pageNum - 1) * ipTableConfig.pageSize, ipTableConfig.pageNum * ipTableConfig.pageSize)"
            :config="ipTableConfig"
            @sortChange="ipTableSortChange"
          >
            <template v-slot:row="data">
              <template v-if="data.column.name == 'ips'">
                <span class="ip-name-cell" v-if="data.row.ips && data.row.ips.filter(ip => ip.ip != null && ip.ip !== '').length > 0">
                  <span class="col-ip" v-for="ip in data.row.ips.filter(ip => ip.ip != null && ip.ip !== '')" :key="ip.ip">
                    {{ ip.ip }}
                  </span>
                </span>
                <span style="margin-left: 6px; color: var(--basic-font-color);" v-else>--</span>
              </template>
            </template>
          </hite-static-table>
          <div class="ip-table-pagination" v-if="ipPage && ipPage.length > 0">
            <el-pagination
              @size-change="ipTableSizeChange"
              @current-change="ipTableCurrentChange"
              :current-page.sync="ipTableConfig.pageNum"
              :page-sizes="[10, 20, 50, 100]"
              :page-size="ipTableConfig.pageSize"
              small
              layout="total, sizes, prev, pager, next, jumper"
              :total="ipTableConfig.total"
              popper-class="select_bottom"
            >
            </el-pagination>
          </div>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeIpTableDialog">关闭</hite-button>
      </div>
    </hite-dialog>
    <device-refresh ref="deviceRefresh" />
  </div>
</template>

<script src="./index.js"></script>


<style lang="scss" scoped>
.resource-container {
  .leftsideBody {
    .filter-tree {
      background-color: transparent;
    }
  }
  .rightsideBody {
    .form-wrapper {
      height: 100%;
    }
  }
  .report-name-cell {
    display: inline-block;
    white-space: nowrap;
    width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    vertical-align: middle;
    .col-ip {
      white-space: nowrap;
      color: var(--basic-font-color);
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
      user-select: none;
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

  ::v-deep {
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
  }

  .import-btn {
    display: inline-block;
    ::v-deep {
      .el-button {
        width: 32px;
        height: 32px;
        margin-right: 0;
        border: 1px solid var(--basic-border-color);
        background: var(--left-menu-bg);
      }
    }
  }

  .import-icon-button {
    border: 1px solid var(--basic-border-color);
    background: var(--left-menu-bg);
  }
}
::v-deep {
  .el-table__row-line-through {
    text-decoration: line-through;
  }
}
</style>

<style lang="scss">
.ip-name-cell {
  display: flex;
  flex-wrap: wrap;
  text-align: left;
  .col-ip {
    color: var(--basic-font-color);
    border: 1px solid var(--el-cascader-tag-border-color);
    border-radius: 4px;
    font-size: 14px;
    line-height: 22px;
    height: 24px;
    padding: 0 5px;
    margin: 2px 0 2px 6px;
  }
}
.ip-table-pagination {
  height: 41px;
  padding-top: 1px;
  padding: 0px 16px;
  display: -webkit-box;
  display: -ms-flexbox;
  display: flex;
  -webkit-box-align: center;
  -ms-flex-align: center;
  align-items: center;
  -webkit-box-pack: end;
  -ms-flex-pack: end;
  justify-content: flex-end;
}
</style>
