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
          <hite-tree class="filter-tree" :data="metaTree" :props="treeProps" :highlight-current="true" :render-content="renderNode"
            :filter-node-method="(value, data, node) => this.$filterNode(value, data, node, treeProps.label)"
            :expand-on-click-node="false" node-key="name" default-expand-all @current-change="metaChange" ref="tree">
          </hite-tree>
        </div>
      </div>
      <div class="rightsideBody" slot="rightside">
        <section class="right-flexible-wrapper">
          <div class="form-wrapper">
            <hite-main-table ref="table" v-if="tableLoaded" v-model="tableConfig" :page="page" @load="loadPage" :meta="current">
              <template #headers v-if="$hasPermission('monitor:performance:enable')">
                <hite-button @click="batch(true);">启用</hite-button>
                <hite-button @click="batch(false);">停用</hite-button>
                <hite-button v-if="hasDiscovery(current,true)" @click="openBatchResourceDiscovery(current)">刷新</hite-button>
              </template>
              <template v-slot:row="data">
                <hite-enum
                  v-if="data.column.name === 'monitorState'"
                  :class="getMonitorStateColor(data.row.monitorState)"
                  :value="data.row.monitorState"
                  :enum="data.column.parameters.enum"
                ></hite-enum>
                <hite-enum
                  v-if="data.column.name === 'workingState'"
                  :class="getWorkingStateColor(data.row.workingState)"
                  :value="data.row.workingState"
                  :enum="data.column.parameters.enum"
                ></hite-enum>
                <template v-if="data.column.name == 'hostId'">
                  <hite-tooltip effect="dark" :content="data.row.hostLabel" placement="top">
                    <a @click="$toPage({name: 'performanceDetail', params:{meta: data.row.hostMetaClass, template: 'resource', id: data.row.hostId}})" class="report-name-cell" style="color:#18AFFF;" v-if="data.row.hostLabel != null && data.row.hostLabel !== ''">{{ data.row.hostLabel }}</a>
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
    <hite-beeper type="websocket" :topics="['meta_object_resource_create','meta_object_resource_delete']" @beep="refreshTree"></hite-beeper>
    <hite-beeper type="websocket" topics="meta_object_resource_change" @beep="refreshPage"></hite-beeper>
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
