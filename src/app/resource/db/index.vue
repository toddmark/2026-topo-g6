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
            <hite-main-table ref="table" v-if="tableLoaded" v-model="tableConfig" :page="page" @load="loadPage">
              <template #headers>
                <hite-button v-permission="$ifLikeAdministrator() || [`cmdb:resource:${current.name}:add`]" @click="addClick" v-if="notAbstract">新增</hite-button>
                <hite-button v-permission="$ifLikeAdministrator() || [`cmdb:resource:${current.name}:del`]" @click="batchDelete">删除</hite-button>
                <hite-button v-if="hasDiscovery(current.name,true)" @click="openBatchResourceDiscovery(current.name)">刷新</hite-button>
                <hite-button @click="exportResource" v-if="showExport">导出</hite-button>
                <hite-button v-if="current.name === 'ipDevice'" @click="openUpdateMetaClass(current.name)">修改类型</hite-button>
              </template>
            </hite-main-table>
          </div>
        </section>
      </div>
    </left-right-template>
    <discovery-dialog :plan="discovery.plan" :mode="discovery.mode" v-if="discovery.visible" @done="closeDiscovery" :disableItems="discovery.disableItems"></discovery-dialog>
    <hite-dialog title="修改类型" :visible.sync="dialogUpdateMetaClassVisible" width="400px" @close="dialogUpdateMetaClassClose">
      <hite-form :model="metaClassForm" :rules="metaClassRules" label-position="right" label-width="80px" ref="metaClassForm"
        class="dialog-form">
        <hite-form-item label="类型" prop="metaClass">
          <hite-select v-model="metaClassForm.metaClass" :options="metaClassOptions"></hite-select>
        </hite-form-item>
      </hite-form>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="dialogUpdateMetaClassClose">取消</hite-button>
        <hite-button @click="confirmUpdateMetaClass">保存</hite-button>
      </div>
    </hite-dialog>
    <hite-beeper type="websocket" :topics="['meta_object_resource_create','meta_object_resource_delete']" @beep="refreshTree"></hite-beeper>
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
}
</style>
