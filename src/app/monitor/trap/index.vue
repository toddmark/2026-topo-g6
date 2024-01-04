<template>
  <div class="container trap-container">
    <left-right-template :leftWidth="260" height="100%">
      <div class="leftsideBody" slot="leftside">
        <div class="search-wrapper">
          <hite-input placeholder="关键词搜索" v-model="filterText" style="flex: 1; height: 32px;">
            <svg-icon icon-class="search" slot="suffix" class-name="icon-search" />
          </hite-input>
        </div>
        <div class="tree-wrapper">
          <hite-tree class="filter-tree" :data="treeData" :props="defaultProps" :highlight-current="true"
            :expand-on-click-node="false" node-key="name" default-expand-all :filter-node-method="filterNode"
            @current-change="nodeClick" ref="tree">
          </hite-tree>
        </div>
      </div>
      <div class="rightsideBody" slot="rightside">
        <div class="right-flexible-wrapper">
          <hite-main-table ref="table" v-model="tableConfig" v-if="showTable" :page="page" @load="queryTrapList">
            <template #headers>     
              <hite-button type="primary" @click="batchDelTrap">删除</hite-button>
            </template>
          </hite-main-table>
        </div>
      </div>
    </left-right-template>
    <hite-beeper type="websocket" topics="monitor_trap_change" @beep="refreshData"></hite-beeper>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss">
  .trap-container {
    .leftsideBody {
      .search-wrapper {
        display: flex;
        align-items: center;
        margin-bottom: 11px;
        .el-icon {
          font-size: 16px;
          padding: 5px;
          margin-left: 5px;
        }
      }
      .tree-wrapper {
        flex: 1;
        overflow: auto;

        .filter-tree {
          background-color: transparent;
        }
      }
    }
  }
</style>