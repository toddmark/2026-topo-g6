<template>
  <div class="container reportItems-container">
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
          <hite-tree
            class="filter-tree"
            :data="rulesData"
            :props="defaultProps"
            :highlight-current="true"
            node-key="id"
            :expand-on-click-node="false"
            default-expand-all
            :filter-node-method="(value, data, node) => this.$filterNode(value, data, node, defaultProps.label)"
            @node-click="nodeClick"
            :render-content="renderContent"
            ref="tree">
          </hite-tree>
        </div>
      </div>
      <div class="rightsideBody" slot="rightside">
        <div class="right-flexible-wrapper">
          <hite-main-table ref="table" :config="tableConfig" :page="page" @load="loadPage">
            <template #headers>
              <hite-button permission="report:record:del" @click="batchDelReportItems">删除</hite-button>
            </template>
            <template v-slot:row="data">
              <hite-enum 
                v-if="data.column.name =='status'"
                :class="getExecStatusColor(data.row.status)"
                :value="data.row.status"
                enum="report_exec_status"
              ></hite-enum>
              <template v-if="data.column.name == 'reportName'">
                <hite-tooltip effect="dark" :content="data.row.reportName" placement="top">
                  <a @click="$toPage({name: 'reportItemsDetail', params:{id: data.row.id}})" class="report-name-cell" style="color:#18AFFF;" v-if="data.row.status == '2'">{{ data.row.reportName }}</a>
                  <span  class="report-name-cell" v-else>{{ data.row.reportName }}</span>
                </hite-tooltip>
              </template>
            </template>
          </hite-main-table>
        </div>
      </div>
    </left-right-template>
    <hite-beeper type="websocket" topics="report_record_change" @beep="initTree"></hite-beeper>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss">
  .reportItems-container {
    .tree-wrapper {
      flex: 1;
      overflow: auto;
      .filter-tree {
        background-color: transparent;
        .el-tree-node {
          .el-tree-node__content {
            max-width: 100%;
          }
        }
      }
    }
    .report-name-cell {
      display: inline-block;
      white-space: nowrap;
      width: 100%;
      overflow: hidden;
      text-overflow: ellipsis;
      vertical-align: middle;
    }   
  }
</style>
<style lang="scss" scoped>
::v-deep {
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

      .node-icon .iconfont {
        background: #ffffff;
        border-radius: 2px;
      }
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
}
</style>
