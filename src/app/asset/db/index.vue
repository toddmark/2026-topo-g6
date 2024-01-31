<template>
  <div class="container asset-container">
    <left-right-template :leftWidth="260" height="100%">
      <div class="leftsideBody" slot="leftside">
        <div class="search-wrapper">
          <hite-input placeholder="关键字查询" v-model="filterText" class="search-input" style="margin-bottom: 8px;">
            <div class="search-suffix" slot="suffix">
              <i class="iconfont" style="width: 14px; height: 14px; opacity: 0.6; filter: alpha(opacity=60);" :style=" $$theme == 'dark'? 'color: #FFFFFF': 'color: #8C8C8C'">&#xe683;</i>
            </div>
          </hite-input>
        </div>
        <div class="left-flexible-wrapper">
          <hite-tree class="filter-tree" :data="metaTree" :props="treeProps" :highlight-current="true"  :filter-node-method="(value, data, node) => this.$filterNode(value, data, node, treeProps.label)"
            :expand-on-click-node="false" node-key="name" default-expand-all @current-change="metaChange" ref="tree">
          </hite-tree>
        </div>
      </div>
      <div class="rightsideBody" slot="rightside">
        <section class="right-flexible-wrapper">
          <div class="form-wrapper">
            <hite-main-table ref="table" v-if="tableConfig != null" v-model="tableConfig" :page="page" @load="loadPage">
              <template #headers>
                <hite-button type="primary" @click="addClick">新增</hite-button>
                <hite-button type="primary" @click="syncClick">同步</hite-button>
                <hite-button type="primary" @click="batchDelete">删除</hite-button>
              </template>
            </hite-main-table>
          </div>
        </section>
      </div>
    </left-right-template>
    <hite-dialog :title="currentNode && (currentNode.label + '-' ) + '同步资产'" :visible.sync="sync.visible" width="1300px" height="80%" :append-to-body="false" @close="closeSync">
      <div class="dialog-content">
        <div class="sync-left">
          <div class="sync-left-top">
            <span class="sync-label">规则</span>
            <hite-select v-model="syncId" :options="syncOptions" @change="v => typeChange(v)"></hite-select>
          </div>
          <div class="sync-body">
            <div class="body-title">待选资源</div>
            <hite-main-table ref="resourceTable" v-model="resourceTableConfig" v-if="sync.visible" :pagination-brief="true" :page="resourcePage" @load="getResourceList">
            </hite-main-table>
          </div>
        </div>
        <div class="sync-middle" @click="addResource">
        </div>
        <div class="sync-right">
          <div class="sync-body">
            <div class="body-title">已选资源</div>
            <div class="del-div">
              <hite-button type="primary" @click="batchDelSelResource">删除</hite-button>
            </div>
            <div class="right-table">
              <hite-static-table ref="selResourceTable" :config="selResourceTableConfig" :value="selResourcePage">
              </hite-static-table>
            </div>
          </div>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="closeSync">取消</hite-button>
        <hite-button type="primary" @click="confirmAllSync">同步所有</hite-button>
        <hite-button type="primary" @click="confirmSync">同步已选</hite-button>
      </div>
    </hite-dialog>
    <hite-beeper type="websocket" topics="meta_object_asset_change" @beep="refreshData"></hite-beeper>
  </div>
</template>

<script src="./index.js"></script>


<style lang="scss" scoped>
.asset-container {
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
  .dialog-content {
    height: 557px;
    padding: 24px 16px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    .sync-left, .sync-right {
      flex: 1;
      height: 100%;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }
    .sync-left {
      .sync-left-top {
        display: flex;
        justify-content: space-between;
        align-items: center;
        .sync-label {
          white-space: nowrap;
          color: var(--basic-font-color);
          font-size: 14px;
          font-weight: 400;
          margin-right: 5px;
        }
      }
    }
    .sync-right {
      padding-top: 32px;
      .right-table {
        border: 1px solid var(--static-table-wrapper-border-color);
        flex: 1;
        overflow: hidden;
      }
    }
    .sync-body {
      padding-top: 8px;
      flex: 1;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      .body-title {
        height: 36px;
        border: 1px solid var(--static-table-wrapper-border-color);
        border-bottom: 0 none;
        padding-left: 12px;
        padding-right: 12px;
        font-size: 14px;
        font-weight: 400;
        color: var(--basic-font-color);
        line-height: 36px;
      }
      .del-div {
        padding: 5px 11px 5px 11px;
        border: 1px solid var(--static-table-wrapper-border-color);
        border-bottom: 0 none;
      }
    }
    .sync-middle {
      width: 40px;
      height: 36px;
      background: #147BF4;
      border-radius: 4px 4px 4px 4px;
      margin-left: 24px;
      margin-right: 24px;
      cursor: pointer;
      text-align: center;
      &::before {
        content: '>';
        color: rgba(255,255,255,0.96);
        font-size: 14px;
        line-height: 36px;
        text-align: center;
      }
    }

    .main-table-container {
      flex: 1;
      overflow: auto;
      border: 0 none;
      ::v-deep {
        .btn-group {
          margin: 0;
          padding: 5px 11px 5px 11px;
          border: 1px solid var(--static-table-wrapper-border-color);
          border-bottom: 0 none;
        }
        .input-with-select {
          width: 360px;
        }

        .table-content {
          border: 1px solid var(--static-table-wrapper-border-color);
          overflow-x: hidden;
        }
      }
    }
    ::v-deep .static-table-container {
      .table-wrapper {
        margin-right: -1px;
        .static-table-wrapper {
          border: 0 none;
          &::after {
            width: 0;
            height: 0;
            display: none;
          };
        }
      }

    }
  }
}
</style>
