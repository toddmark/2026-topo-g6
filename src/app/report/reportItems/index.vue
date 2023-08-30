<template>
  <div class="container reportItems-container">
    <left-right-template :leftWidth="260" height="100%">
      <div class="leftsideBody" slot="leftside">
        <div class="search-wrapper">
          <hite-input
            placeholder="关键词搜索"
            v-model="filterText"
            style="flex: 1; height: 32px;"
          >
            <svg-icon icon-class="search" slot="suffix" class-name="icon-search" />
          </hite-input>
        </div>
        <div class="tree-wrapper">
          <hite-tree
            class="filter-tree"
            :data="rulesData"
            :props="defaultProps"
            :highlight-current="true"
            node-key="id"
            default-expand-all
            :filter-node-method="filterNode"
            @node-click="nodeClick"
            ref="tree">
          </hite-tree>
        </div>
      </div>
      <div class="rightsideBody" slot="rightside">
        <div class="right-flexible-wrapper">
          <hite-main-table ref="table" v-model="tableConfig" :page="page" @load="loadPage">
            <template #headers>
              <hite-permission-button type="primary" permission="report:record:del" @click="batchDelReportItems">删除</hite-permission-button>
            </template>
            <template v-slot:row="data">
              <hite-enum 
                v-if="data.column.name =='status'"
                :class="getExecStatusColor(data.row.status)"
                :value="data.row.status"
                enum="report_exec_status"
              ></hite-enum>
              <span v-if="data.column.name =='duration'">{{ data.row.duration != null ?data.row.duration / 1000: '' }}</span>
            </template>
          </hite-main-table>
        </div>
      </div>
    </left-right-template>
    <hite-beeper v-show="false" type="websocket" topics="report_record_change"
      @beep="initTree"></hite-beeper>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss">
  .reportItems-container {
    .search-wrapper {
      display: flex;
      align-items: center;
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
</style>