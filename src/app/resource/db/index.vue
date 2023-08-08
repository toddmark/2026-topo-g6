<template>
  <div class="container resource-container">
    <left-right-template :leftWidth="260" height="100%" containerBackGroundColor="#2C303B">
      <div class="leftsideBody" slot="leftside">
        <div class="left-flexible-wrapper">
          <hite-tree class="filter-tree" :data="metaTree" :props="treeProps" :highlight-current="true"
              :expand-on-click-node="false" node-key="name" default-expand-all @current-change="metaChange" ref="tree">
          </hite-tree>
        </div>
      </div>
      <div class="rightsideBody" slot="rightside">
        <section class="right-flexible-wrapper">
          <div class="form-wrapper">
            <hite-main-table ref="table" v-if="tableLoaded" v-model="tableConfig" :page="page" @load="loadPage">
              <template #headers>
                <hite-button type="primary" @click="addClick">新增</hite-button>
                <hite-button type="primary" @click="batchDelete">删除</hite-button>
              </template>
            </hite-main-table>
          </div>
        </section>
      </div>
    </left-right-template>
    <hite-beeper v-show="false" type="websocket" topics="meta_object_resource_change"
      @beep="refreshTree"></hite-beeper>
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
}
</style>