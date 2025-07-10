<template>
  <section class="filter-panel-container">
    <header v-if="!readonly" class="filter-panel-header">
      <hite-button type="text" class="add-filter" @click="addFilter(currentValue, 0)"><span
          class="add-text">新增</span></hite-button>
      <div class="header-wrapper clearfix">
        <slot name="headers"></slot>
      </div>
    </header>
    <header v-if="forceShowHeader" class="filter-panel-header">
      <div class="header-wrapper clearfix">
        <slot name="headers"></slot>
      </div>
    </header>
    <main class="filter-panel-main">
      <div class="header-title" v-if="showHeader">
        <div class="col column-name" :style="'width:' + (60 + (level - 1) * 36) + 'px;'">{{ headerTitles[0] }}</div>
        <div class="col param-key" style="flex: 1; overflow: hidden; text-overflow: ellipsis;">{{ headerTitles[1] }}</div>
        <div class="col param-comparison" style="width:140px;">{{ headerTitles[2] }}</div>
        <div class="col param-value" style="flex: 2; overflow: hidden; text-overflow: ellipsis;">{{ headerTitles[3] }}
        </div>
        <div v-if="headerTitlesMap.unit" class="col param-unit" style="width:140px;">单位</div>
        <div v-if="headerTitlesMap.thresholdSource" class="col param-source" style="width:140px;">阈值来源</div>
        <div class="col param-relation" style="width:100px;" v-if="showRelation">{{ headerTitles[4] }}</div>
        <div class="col column-operation" v-if="!readonly" style="width:80px;">操作</div>
      </div>
      <el-tree :data="currentValue.filters" default-expand-all node-key="index" :expand-on-click-node="false"
        :props="defaultProps" :class="['filter-panel-tree', { 'liketable-tree': showHeader }]" :indent="36" ref="tree">
        <template slot-scope="{node, data}">
          <div class="custom-tree-node">
            <!-- 序号 -->
            <div class="node-label" :style="'width: 36px; margin-right:' + (24 + (level - node.level) * 36) + 'px;'">
              <span>{{ aliasMap[data.index] }}</span>
            </div>
            <!-- 列名 -->
            <div style="flex: 1; overflow: hidden; text-overflow: ellipsis;" :class="{ 'left-border': showHeader }">
              <template v-if="columnType == 'indicator'">
                <indicator-item :class="{ 'indicator-item-readonly': readonly }" style="width: 100%;" v-model="data.column" :limit="{type: 'struct'}" :meta="meta" @loaded="(params) => indicatorLoad(data, params)" @change="v=> indicatorChange(data)" :disabled="readonly"></indicator-item>
              </template>
              <template v-else-if="columnType == 'input'">
                <hite-input v-if="!readonly" v-model="data.column"></hite-input>
                <span v-else>{{data.column}}</span>
              </template>
              <template v-else>
                <template v-if="!readonly">
                  <hite-select v-model="data.column" :options="columns" @change="v => columnChange(v, data)" first :readonly="readonly"></hite-select>
                </template>
                <hite-enum v-model="data.column" :options="columns" v-else> </hite-enum>
              </template>
            </div>
            <!-- 比较符 -->
            <div style="width:140px;" :class="{ 'left-border': showHeader }">
              <template v-if="!readonly">
                <hite-select v-if="data.$$column && data.$$column.type === 'NUMBER'" v-model="data.comparison" :options="filterNumberComparison()" first>
                </hite-select>
                <hite-select v-else-if="data.$$column && data.$$column.type === 'DATE'" v-model="data.comparison" :enum="'time_comparison'" first>
                </hite-select>
                <hite-select v-else-if="data.$$column && (data.$$column.type === 'META' || data.$$column.type === 'ENUM')" v-model="data.comparison" :enum="'meta_comparison'" first>
                </hite-select>
                <hite-select v-else v-model="data.comparison" :options="filterSystemComparison()" first>
                </hite-select>
              </template>
              <hite-enum v-model="data.comparison" enum="system_comparison" v-else></hite-enum>
            </div>
            <!-- 参数 -->
            <div style="flex: 2; overflow: hidden; text-overflow: ellipsis;" :class="{ 'left-border': showHeader }">
              <params-box
                :currentValue="currentValue"
                :data="data"
                :meta="meta"
                :readonly="readonly"
                :columns="columns"
                :resourceClass="resourceClass"
                :columnType="columnType"
                :useParamsSelect="useParamsSelect"
              />
            </div>
            <!-- 单位 -->
            <div v-if="headerTitlesMap.unit" :class="{ 'left-border': showHeader }" style="width: 140px;">
              <hite-enum v-model="data.column" :options="unitOptions"> </hite-enum>
            </div>
            <!-- 阈值来源 -->
            <div v-if="headerTitlesMap.thresholdSource" :class="{ 'left-border': showHeader }" style="width: 140px;">
              <hite-enum :value="getThresholdSourceValue({ data })" enum="detector_compare_type" />
            </div>
            <!-- 关联条件 -->
            <div style="width:100px;" v-if="levelData[node.level][levelData[node.level].length - 1] !== data.index"
              :class="{ 'left-border': showHeader }">
              <hite-select v-model="data.condition"
                :options="[{ 'value': 'AND', 'label': '且' }, { 'value': 'OR', 'label': '或' }]" v-if="!readonly">
              </hite-select>
              <hite-enum v-model="data.condition"
                :options="[{ 'value': 'AND', 'label': '且' }, { 'value': 'OR', 'label': '或' }]" v-else> </hite-enum>
            </div>
            <div style="width:100px;" v-else-if="showRelation" :class="{ 'left-border': showHeader }"></div>
            <!-- 添加/删除按钮 -->
            <div class="row-btn" style="width:80px;" v-if="!readonly" :class="{ 'left-border': showHeader }">
              <i class="row-icon el-icon-plus" @click="addFilter(data, node.level)"
                v-if="levelLimit > 1 && node.level < levelLimit"></i>
              <i class="row-icon el-icon-delete" @click="deleteFilter(node, data)"></i>
            </div>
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
    border: 1px solid var(--static-table-wrapper-border-color);
    border-bottom: 0 none;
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

    .header-wrapper {
      display: inline-block;
    }
  }

  .filter-panel-main {
    border: 1px solid var(--static-table-wrapper-border-color);

    // border-top: 0 none;
    .header-title {
      height: 40px;
      display: flex;
      align-items: center;
      background: var(--header-row-class-name-bg);
      color: var(--basic-font-color);
      border-bottom: 1px solid var(--header-row-class-name-border-color);

      .col {
        height: 100%;
        line-height: 38px;
        padding-left: 12px;
        padding-right: 12px;
        color: var(--basic-font-color);

        &:nth-child(n+2) {
          border-left: 1px solid var(--header-row-class-name-border-color);
        }
      }
    }

    .filter-panel-tree {

      .expanded,
      .is-leaf {
        display: none;
      }

      .el-tree-node {
        margin-top: 4px;

        .el-tree-node__content {
          background: var(--filter-panel-el-tree-node-bg);
          height: 48px;
        }
      }

      >.el-tree-node:first-child {
        margin-top: 0;
      }

      .custom-tree-node {
        display: flex;
        align-items: center;
        height: 100%;
        width: 100%;
        font-size: 14px;
        font-weight: 400;
        color: var(--basic-font-color);
        cursor:default;

        >div {
          height: 100%;
          padding-left: 12px;
          padding-right: 12px;
          display: flex;
          align-items: center;
          // justify-content: center;
        }

        .left-border {
          border-left: 1px solid var(--header-row-class-name-border-color);
        }

        .node-label {
          height: 100%;
          background: var(--filter-panel-node-label-bg);
          text-align: center;
          line-height: 48px;
        }

        .row-btn {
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

      &.liketable-tree {
        .el-tree-node {
          margin-top: 0;

          &:nth-child(n + 2) {
            border-top: 1px solid var(--header-row-class-name-border-color);
          }
        }

        .custom-tree-node {
          .node-label {
            background: transparent;
          }
        }
      }

      .indicator-item-readonly {
        .el-cascader .el-input .el-input__inner[disabled] {
          background: unset;
          border: unset;
        }
      }
    }
  }

  .filter-panel-footer {
    margin-top: 6px;
    padding-left: 12px;
    height: 32px;
    line-height: 30px;
    border-radius: 4px 4px 4px 4px;
    background: var(--input__inner-disabled-bg);
    border: 1px solid var(--basic-border-color);

    >p {
      height: 100%;
      line-height: 30px;
      font-size: 14px;
      font-weight: 400;
      color: var(--basic-font-color);
    }
  }
}
</style>
