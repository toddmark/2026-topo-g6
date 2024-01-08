<template>
  <div class="container trapRecognize-container">
    <left-right-template :leftWidth="250" height="100%" mode="switch">
      <div slot="leftside" class="leftsideBody">
        <div class="tree-wrapper">
          <hite-tree
            class="filter-tree"
            :data="trapTreeData"
            :props="defaultProps"
            :highlight-current="true"
            :expand-on-click-node="false"
            node-key="id"
            default-expand-all
            @node-click="nodeClick"
            ref="tree">
          </hite-tree>
        </div>
      </div>
      <div slot="rightside" class="rightsideBody">
        <div class="right-flexible-wrapper">
          <hite-main-table ref="table" :config="currTreeNode && currTreeNode.name == 'ifOperStatus'? operStatusTableConfig: tableConfig" v-if="showTable" :page="page" @load="loadPage">
            <template #headers>
              <hite-button type="primary" permission="sso:user:add" @click="addTrapRecognize">新增</hite-button>
              <hite-button type="primary" permission="sso:user:del" @click="batchDelTrapRecognize">删除</hite-button>
            </template>
            <template v-slot:row="data">
              <template v-if="data.column.name == 'resourceLabel'">
                <a
                  @click="$toPage({name: 'performanceDetail', params:{meta: data.row.resourceClass, template: 'resource', id: data.row.resourceId}})"
                  style="color:#18AFFF">
                  {{ data.row.resourceLabel}}
                </a>
              </template>
            </template>
          </hite-main-table>
        </div>
      </div>
    </left-right-template>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss" scoped>
  .trapRecognize-container {
    .file-list {
      float: right;
      height: 32px;
      line-height: 32px;
      margin-right: 5px;
      .file-success, .file-remove {
        font-size: 12px;
      }
      .file-success {
        display: inline-block;
        color: #52BC47;
      }
      .file-remove {
        display: none;
        color: #606266;
        cursor: pointer;
      }
      &:hover {
        .file-success {
          display: none;
        }
        .file-remove {
          display: inline-block;
        }
      }
    }
  }
</style>
