<template>
  <section class="filter-panel-container">
    <header v-if="!readonly" class="filter-panel-header">
      <el-button type="text" class="add-filter" @click="addFilter(currentValue, 0)"><span class="add-text">+</span><span class="add-text">新增</span></el-button>
    </header>
    <main class="filter-panel-main">
      <el-tree :data="currentValue.filters" default-expand-all node-key="index" :expand-on-click-node="false"
        :props="defaultProps" class="filter-panel-tree" :indent="36" ref="tree">
        <template slot-scope="{node, data}">
          <div class="custom-tree-node">
            <div class="node-label" :style="'margin-right:' + (140 + (level - node.level) * 36)   + 'px;'">
              <span>{{ aliasMap[data.index] }}</span>
            </div>
            <div style="width:200px">
              <hite-select v-model="data.column" :options="columns" :disabled="readonly"></hite-select>
            </div>
            <div style="width:100px; margin-left: 8px;">
              <hite-select v-model="data.comparison" :enum="'system_comparison'" :disabled="readonly">
              </hite-select>
            </div>
            <div style="width:200px; margin-left: 8px;">
              <el-input  v-model="data.params" :readonly="readonly"></el-input>
            </div>
            <div style="width:100px; margin-left: 8px;" v-if="levelData[node.level][levelData[node.level].length -1] !==data.index">
              <hite-select v-model="data.condition" :options="[{'value':'and', 'label': '且'}, {'value':'or', 'label': '或'}]"  :disabled="readonly">
              </hite-select>
            </div>
            <template v-if="!readonly">
              <div class="row-btn">
                <i class="row-icon el-icon-plus" @click="addFilter(data, node.level)" v-if="mode=='tree' && node.level < 5"></i>
                <i class="row-icon el-icon-delete" @click="deleteFilter(node, data)"></i>
              </div>
            </template>
          </div>
        </template>
      </el-tree>
    </main>
    <footer class="filter-panel-footer">
      <p>表达式：{{ expressionShow }}</p>
    </footer>
  </section>
</template>

<script src="./main.js"></script>
<style lang="scss">
  .filter-panel-container {
    background: transparent;
    .filter-panel-header {
      height: 36px;
      border: 1px solid #20242F;
      padding: 0 12px;
      line-height: 34px;
      .add-filter {
         .add-text {
           font-size: 14px;
           height: 22px;
           color: #39ADFF;
           &:first-of-type {
            margin-right: 8px;
           }
         }
      }
    }
    .filter-panel-main {
      border: 1px solid #20242F;
      // border-top: 0 none;
      .filter-panel-tree {
        margin-bottom: -4px;
        .expanded, .is-leaf {
          display: none;
        }
        .el-tree-node__content {
          margin-bottom: 4px;
          height: 48px;
          background: #272B35;
        }
        .custom-tree-node {
          display: flex;
          align-items: center;
          height: 100%;
          font-size: 14px;
          font-weight: 400;
          color: #fff;
          .node-label {
            width:36px;
            height: 100%;
            background: #20232B;
            text-align: center;
            line-height: 48px;
          }
          .row-btn {
            margin-left: 15px;
            display: flex;
            align-items: center;
            .row-icon {
              color: #39ADFF;
              font-size: 18px;
              &:not(:last-of-type) {
                margin-right: 8px;
              }
            }
          }
        }
      }
    }
    .filter-panel-footer {
      margin-top: 8px;
      padding-left: 6px;
      > p {
        height: 22px;
        line-height: 22px;
        font-size: 14px;
        font-weight: 400;
        color: #fff;
        margin: 0;
      }
    }
  }
</style>
