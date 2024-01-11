<template>
  <div class="container resource-container">
    <left-right-template :leftWidth="260" height="100%">
      <div class="leftsideBody" slot="leftside">
        <div class="search-wrapper">
          <hite-input placeholder="关键词搜索" v-model="filterText" style="flex: 1; margin-bottom: 8px; height: 32px">
            <i slot="suffix" class="el-input__icon el-icon-search"></i>
          </hite-input>
        </div>
        <div class="left-flexible-wrapper">
          <el-tree ref="tree" class="filter-tree" :data="metaTree" :props="treeProps"
            :render-content="renderNode" :highlight-current="true"  :filter-node-method="filterNode"
            :expand-on-click-node="false" node-key="name" default-expand-all @current-change="metaChange">
          </el-tree>
        </div>
      </div>
      <div class="rightsideBody" slot="rightside">
        <section class="right-flexible-wrapper">
          <div class="form-wrapper">
            <hite-main-table ref="table" v-if="tableLoaded" v-model="tableConfig" :page="page" @load="loadPage">
              <template #headers>
                <hite-button type="primary" @click="addClick" v-if="notAbstract">新增</hite-button>
                <hite-button type="primary" @click="batchDelete">删除</hite-button>
              </template>
            </hite-main-table>
          </div>
        </section>
      </div>
    </left-right-template>
    <discovery-dialog :plan="discovery.plan" :mode="discovery.mode" v-if="discovery.visible" @done="closeDiscovery" :disableItems="discovery.disableItems"></discovery-dialog>
    <hite-beeper type="websocket" :topics="['meta_object_resource_create','meta_object_resource_delete']" @beep="refreshTree"></hite-beeper>
  </div>
</template>

<script src="./index.js"></script>


<style lang="scss">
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
</style>
