<template>
  <div class="container trap-container">
    <left-right-template :leftWidth="260" height="100%">
      <div class="leftsideBody" slot="leftside">
        <div class="search-wrapper">
          <hite-input placeholder="关键字查询" v-model="filterText" class="search-input">
            <div class="search-suffix" slot="suffix">
              <i class="iconfont" style="width: 14px; height: 14px; opacity: 0.6; filter: alpha(opacity=60);" :style=" $$theme == 'dark'? 'color: #FFFFFF': 'color: #8C8C8C'">&#xe683;</i>
            </div>
          </hite-input>
        </div>
        <div class="tree-wrapper">
          <hite-tree class="filter-tree" :data="treeData" :props="defaultProps" :highlight-current="true"
            :expand-on-click-node="false" node-key="name" default-expand-all :filter-node-method="(value, data, node) => this.$filterNode(value, data, node, defaultProps.label)"
            @current-change="nodeClick" ref="tree">
          </hite-tree>
        </div>
      </div>
      <div class="rightsideBody" slot="rightside">
        <div class="right-flexible-wrapper">
          <hite-main-table ref="table" v-model="tableConfig" v-if="showTable" :page="page" @load="queryTrapList">
            <template #headers>     
              <hite-button @click="batchDelTrap" permission="monitor:trap:del">删除</hite-button>
            </template>
          </hite-main-table>
        </div>
      </div>
    </left-right-template>
    <!-- <hite-beeper type="websocket" topics="monitor_trap_change" @beep="refreshData"></hite-beeper> -->
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss">
  .trap-container {
    .leftsideBody {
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