<template>
  <div class="container resource-container">
    <left-right-template :leftWidth="260" height="100%" containerBackGroundColor="#2C303B">
      <div slot="leftside">
        <hite-tree class="filter-tree" :data="metaTree" :props="treeProps" :highlight-current="true"
            :expand-on-click-node="false" node-key="name" default-expand-all @node-click="metaChange" ref="tree">
        </hite-tree>
      </div>
      <div slot="rightside">
        <section class="right-flexible-wrapper">
          <div class="form-wrapper">
            <hite-main-table ref="table" v-if="tableLoaded" v-model="tableConfig" :page="page" @load="loadPage">
              <template #headers>
                <hite-button type="primary">新增</hite-button>
                <hite-button type="primary">删除</hite-button>
              </template>
            </hite-main-table>
          </div>
        </section>
      </div>
    </left-right-template>
  </div>
</template>

<script src="./index.js"></script>


<style lang="scss">
.resource-container {
  .leftside {
    .filter-tree {
      background-color: transparent;
    }
  }
}
</style>