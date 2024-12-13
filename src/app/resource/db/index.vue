<template>
  <div class="container resource-container">
    <left-right-template :leftWidth="260" height="100%">
      <div class="leftsideBody" slot="leftside">
        <div class="search-wrapper">
          <hite-input placeholder="关键字查询" v-model="filterText" class="search-input">
            <div class="search-suffix" slot="suffix">
              <i class="iconfont" style="width: 14px; height: 14px; opacity: 0.6; filter: alpha(opacity=60);" :style=" $$theme == 'dark'? 'color: #FFFFFF': 'color: #8C8C8C'">&#xe683;</i>
            </div>
          </hite-input>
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
                <hite-button @click="openIpTableDialog">IP定位</hite-button>
                <hite-button v-permission="$ifLikeAdministrator() || [`cmdb:resource:${current.name}:add`]" @click="addClick">新增</hite-button>
                <hite-button v-permission="$ifLikeAdministrator() || [`cmdb:resource:${current.name}:del`]" @click="batchDelete">删除</hite-button>
                <hite-button v-if="hasDiscovery(current.name,true)" @click="openBatchResourceDiscovery(current.name)">刷新</hite-button>
                <hite-button v-if="showImportManagementInfoBtn" @click="openImportManagementInfoDialog">导入管理信息</hite-button>
                <upload-excel class="import-btn" :onSuccess="importSuccess" btnText="导入" v-if="showImportBtn">
                  <hite-button :loading="importBtnLoading">导入</hite-button>
                </upload-excel>
                <hite-button class="export-btn" @click="exportResource" v-if="showExport" :loading="exportResourceLoading">导出</hite-button>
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
    <discovery-dialog :plan="discovery.plan" :mode="discovery.mode" v-if="discovery.visible" @done="closeDiscovery" :disableItems="discovery.disableItems"></discovery-dialog>

    <hite-dialog :title="'修改类型'" :visible.sync="changeMeta.visible" width="700px" height="50%" :append-to-body="false" @close="closeChange">
      <div class="dialog-wrapper" :v-if="changeMeta.visible">
        <hite-form label-width="120px"
          :model="changeMeta"
          :rules="changeMetaRules"
          ref="changeMetaForm"
          class="dialog-form">
          <hite-row>
            <hite-col :span="12">
              <hite-form-item label="资源名称" prop="ip.label">
                <hite-input v-model="changeMeta.ip.label"></hite-input>
              </hite-form-item>
            </hite-col>
          </hite-row>
          <hite-row>
            <hite-col :span="12">
              <hite-form-item label="转换类型" prop="ip.metaClass">
                <meta-resource v-model="changeMeta.ip.metaClass" :root="'webcam'" :ignore="resourceMetaIgnore"></meta-resource>
              </hite-form-item>
            </hite-col>
            <hite-col :span="12">
              <hite-form-item label="关联链路">
                <hite-input v-model="changeMeta.links.length" :readonly="true"></hite-input>
              </hite-form-item>
            </hite-col>
          </hite-row>
        </hite-form>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button  type="default" @click="closeChange">取消</hite-button>
        <hite-button @click="confirmChange">确认</hite-button>
      </div>
    </hite-dialog>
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
    <hite-beeper type="websocket" :topics="['meta_object_resource_create','meta_object_resource_delete']" @beep="refreshTree"></hite-beeper>
    <hite-beeper type="websocket" topics="meta_object_resource_change" @beep="refreshPage"></hite-beeper>
    <import-management-info-dialog
      v-if="importManagementInfoDialogConfig.visible"
      v-model="importManagementInfoDialogConfig.visible"
      :model="currentSearchModel"
      :resourceClass="current.name"
      @close="closeImportManagementInfoDialog"
    />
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
            <hite-input placeholder="关键字查询" v-model="ipFilter" class="search-input" style="width: 350px" @keyup.enter.native="getIpPage">
              <div class="search-suffix" slot="suffix">
                <i class="iconfont" style="width: 14px; height: 14px; opacity: 0.6; filter: alpha(opacity=60);" :style=" $$theme == 'dark'? 'color: #FFFFFF': 'color: #8C8C8C'">&#xe683;</i>
              </div>
            </hite-input>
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

  .import-btn, .export-btn {
    float: left;
    margin-left: 4px;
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
