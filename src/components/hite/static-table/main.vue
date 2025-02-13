<template>
  <div class="static-table-container">
    <el-row v-if="$slots.headers != null">
      <slot name="headers">
        <div style="display: inline-block; height: 32px;">
        </div>
      </slot>
    </el-row>

    <div class="table-wrapper" ref="tableWrapper">
      <el-table ref="table" :max-height="config.height"
        :highlight-current-row="config.selectMode == 'single' || highlightCurrentRow"
        :height="
          config.propHeight != null
            ? config.propHeight
            : config.tableHeight && config.tableHeight > 0
            ? config.tableHeight
            : undefined
        "
        fit
        :stripe="$$theme == 'light' ? true : false" border lazy :data="tableData" :default-sort="config.sort"
        @sort-change="sortChange" @current-change="onSingleSelect" @selection-change="onSelectionChange"
        @select-all="onManualSelectAllChange"
        @select="onManualSelectChange"
        @expand-change="expandChange"
        @filter-change="filterChange"
        :row-key="rowKey"
        :default-expand-all="config.defaultExpandAll"
        :header-cell-style="headerCellStyle"
        @row-click="rowClick" @row-dblclick="rowDBClick" header-row-class-name="headerRowClassName"
        :header-cell-class-name="headerCellClassNameFun" :cell-style="config.cellStyleFun ? config.cellStyleFun : null"
        :row-class-name="tableRowClassName"
        @cell-mouse-enter="handleCellMouseEnter"
        @cell-mouse-leave="handleCellMouseLeave"
        :cell-class-name="cellClassNameFun" :class="['static-table-wrapper', { 'no-hover': noHover }]"
        :span-method="config.spanMethod" v-if="config.columns && config.columns.length > 0">
        <template v-if="config.dragRow">
          <el-table-column label="" width="50" align="center">
            <i class="iconfont column-drag-row">&#xe694;</i>
          </el-table-column>
        </template>
        <template v-if="config.showIndex">
          <el-table-column type="index" width="60" label="序号"></el-table-column>
        </template>
        <template v-if="!readonly">
          <el-table-column type="selection" :fixed="config.dragRow? false: 'left'" label width="50" align="center"
            v-if="config.selectMode == 'multi'" :selectable="selectable" :disabled="true">
          </el-table-column>
        </template>
        <template v-for="(column, index) in config.columns">
          <el-table-column :show-overflow-tooltip="column.type != 'input' && column.type != 'template' && column.type != 'split' || column.showOverflowTooltip"
            v-if="!column.hidden || (column.hidden && typeof column.hidden == 'function' && !column.hidden())" :key="column.name"
            :sortable="sortable == 'custom' ? (column.sortable == false? false: 'custom') : (column.sortable == false ? false : true )"
            :sort-method="typeof column.sortMethod === 'function' ? column.sortMethod : void 0"
            :prop="column.name" :fixed="column.fixed" :width="config.hideExpand && column.type == 'expand'? -1: column.widthFixed ? column.width : null"
            :min-width="config.hideExpand && column.type == 'expand'? -1: (column.widthFixed ? 100 : column.width)" :type="column.type == 'expand'? 'expand' : null"
            :class-name="getColumnClassName({ column, index })" :sort-orders="['ascending', 'descending']"
            :filters="column.filters" :filter-method="column.filterMethod" :filtered-value="column.filteredValue"
            :column-key="column.name"
            >
            <template slot="header">
              <hite-tooltip effect="dark" type="table-header" :content="column.label" :disabled="column.label == null || column.label == ''" placement="top-start">
                <span class="table-header-title">{{ column.label }}</span>
              </hite-tooltip>
              <i style="font-style: normal; color: #F56C6C; margin-left: 4px;" v-if="column.isRequired">*</i>
            </template>
            <template slot-scope="scope" v-if="column.type != 'nest'">
              <template v-if="column.type === 'expand'">
                <slot name="expand" v-bind:row="scope.row" v-bind:column="column" v-bind:index="scope.rowIndex" />
              </template>
              <span v-else-if="column.type === Date || column.type === 'Date'">
                <hite-placeholder
                  :value="showDate(getCellValue(scope.row, column), column)"
                />
              </span>
              <span v-else-if="column.type === 'enum'">
                <hite-placeholder
                  :value="getCellValue(scope.row, column)"
                  use-default-slot
                >
                  <hite-enum :value="getCellValue(scope.row, column)" :enum="column.enum"
                    :options="column.options"></hite-enum>
                </hite-placeholder>
              </span>
              <span v-else-if="column.type === 'router'">
                <hite-placeholder
                  :value="getCellValue(scope.row, column)"
                  use-default-slot
                >
                  <span class="router-link" @click="linkClick(scope.row, column)">{{ getCellValue(scope.row,column) }}</span>
                </hite-placeholder>
              </span>
              <template v-else-if="column.type === 'template'">
                <slot name="row" v-bind:row="scope.row" v-bind:column="column"
                  v-bind:cell="getCellValue(scope.row, column)" v-bind:index="scope.rowIndex"></slot>
              </template>
              <span v-else-if="column.type === 'eval'">
                <hite-placeholder
                  :value="evalCell(scope.row, scope.rowIndex, column.eval, scope)"
                />
              </span>
              <span v-else-if="column.type === 'html'">
                <span v-html="evalHtml(scope.row, column.html)"></span>
              </span>
              <template v-else-if="column.type === 'vue'">
                <span :id="column.name + scope.$index">{{ evalVue(scope.row, column, scope.$index) }}</span>
              </template>
              <template v-else-if="column.type === 'perf'">
                <hite-placeholder
                  :value="getPerfCellValue(scope.row, column)"
                  use-default-slot
                >
                  <hite-progress v-if="column.progress" :stroke-width="14" :percentage="getPerfCellValue(scope.row, column)"></hite-progress>
                  <span v-else>{{ getPerfCellValue(scope.row, column) }}</span>
                </hite-placeholder>
              </template>
              <span v-else-if="column.type === 'input'">
                <el-input :readonly="readonly" v-model="scope.row[column.name]" :maxlength="column.maxlength || 255"></el-input>
              </span>
              <span v-else-if="column.type === 'person'">
                <hite-placeholder
                  :value="getPersonName(getCellValue(scope.row, column))"
                />
              </span>
              <span v-else-if="column.type === 'meta'">
                <hite-placeholder
                  :value="getCellMetaLabel(getCellValue(scope.row, column),column.metaTemplate)"
                />
              </span>
              <span v-else-if="column.type === 'text'">
                <hite-placeholder
                  :value="getCellValue(scope.row, column)"
                />
              </span>
              <span v-else-if="column.type === 'organization'">
                <hite-placeholder
                  :value="getCellValue(scope.row, column)"
                  use-default-slot
                >
                  <hite-organization-name
                    :value="getCellValue(scope.row, column)"
                  ></hite-organization-name>
                </hite-placeholder>
              </span>
              <span v-else-if="column.type === 'list'">
                <hite-placeholder
                  :value="getCellValue(scope.row, column)"
                  use-default-slot
                >
                  <div class="list-cell">
                    <div
                      class="list-cell-item"
                      :class="{
                        'list-cell-item__highlight':
                          column.highlight && cell === crtListCell,
                      }"
                      v-for="(cell, index) in getList({
                        data: getCellValue(scope.row, column),
                        symbol: column.splitSymbol,
                      })"
                      :key="index"
                      @click="
                        (event) =>
                          listCellClick({ event, cell, scope, column, index })
                      "
                    >
                      <hite-cell-tooltip
                        :value="getListCellVal({ cell, column })"
                      />
                    </div>
                  </div>
                </hite-placeholder>
              </span>
              <span v-else>
                <hite-placeholder :value="getCellValue(scope.row, column)" />
              </span>
            </template>
            <template v-if="column.type == 'nest'">
              <template v-for="nestColumn in column.nestColumns">
                <el-table-column :show-overflow-tooltip="nestColumn.type != 'input' && nestColumn.type != 'template'" :key="nestColumn.name"
                  v-if="!nestColumn.hidden || (nestColumn.hidden && typeof nestColumn.hidden == 'function' && !nestColumn.hidden())"
                  :sortable="sortable == 'custom' ? (nestColumn.sortable == false? false: 'custom') : (nestColumn.sortable == false ? false : true )"
                  :prop="nestColumn.name" :fixed="nestColumn.fixed" :width="nestColumn.widthFixed ? nestColumn.width : null"
                  :min-width="(nestColumn.widthFixed ? 100 : nestColumn.width)" :type="nestColumn.type == 'expand' ? 'expand' : null"
                  :class-name="(nestColumn.type === 'router') ? 'router-tool-tip-color' : ''" :sort-orders="['ascending', 'descending']" >
                  <template slot="header" slot-scope="nestHeaderScope">
                    <template v-if="nestColumn.headerType === 'template'">
                      <slot name="nestHeader" v-bind:column="nestColumn"></slot>
                    </template>
                    <template v-else>
                      <hite-tooltip effect="dark" :content="nestColumn.label" :disabled="nestColumn.label == null || nestColumn.label == ''" placement="top-start">
                        <span class="table-header-title">{{ nestColumn.label }}</span>
                      </hite-tooltip>
                    </template>
                    <i style="color: #F56C6C; margin-left: 4px;" v-if="nestColumn.isRequired">*</i>
                  </template>
                  <template slot-scope="nestScope">
                    <template v-if="nestColumn.type === 'expand'">
                      <slot name="expand" v-bind:row="nestScope.row" v-bind:column="nestColumn" v-bind:index="nestScope.rowIndex" />
                    </template>
                    <span v-if="nestColumn.type === Date || nestColumn.type === 'Date'">
                      <hite-placeholder
                        :value="showDate(getCellValue(nestScope.row,nestColumn),nestColumn)"
                      />
                    </span>
                    <span v-else-if="nestColumn.type === 'enum'">
                      <hite-placeholder
                        :value="getCellValue(nestScope.row, nestColumn)"
                        use-default-slot
                      >
                        <hite-enum :value="getCellValue(nestScope.row, nestColumn)" :enum="nestColumn.enum"
                          :options="nestColumn.options"></hite-enum>
                      </hite-placeholder>
                    </span>
                    <span v-else-if="nestColumn.type === 'router'">
                      <hite-placeholder
                        :value="getCellValue(nestScope.row,nestColumn)"
                        use-default-slot
                      >
                        <span class="router-link" @click="linkClick(nestScope.row, nestColumn)">{{ getCellValue(nestScope.row,nestColumn) }}</span>
                      </hite-placeholder>
                    </span>
                    <span v-else-if="nestColumn.type === 'template'" class="col-template" style="white-space: nowrap">
                      <slot name="row" v-bind:row="nestScope.row" v-bind:column="nestColumn"
                        v-bind:cell="getCellValue(nestScope.row, nestColumn)" v-bind:index="nestScope.rowIndex"></slot>
                    </span>
                    <span v-else-if="nestColumn.type === 'eval'">
                      <hite-placeholder
                        :value="evalCell(nestScope.row, nestScope.rowIndex, nestColumn.eval, nestScope)"
                      />
                    </span>
                    <span v-else-if="nestColumn.type === 'html'">
                      <span v-html="evalHtml(nestScope.row, nestColumn.html)"></span>
                    </span>
                    <template v-else-if="nestColumn.type === 'vue'">
                      <span :id="nestColumn.name + nestScope.$index">{{ evalVue(nestScope.row, nestColumn, nestScope.$index) }}</span>
                    </template>
                    <span v-else-if="nestColumn.type === 'text'">
                      <hite-placeholder
                        :value="getCellValue(nestScope.row, nestColumn)"
                      />
                    </span>
                    <template v-else-if="nestColumn.type === 'perf'">
                      <hite-placeholder
                        :value="getPerfCellValue(nestScope.row, nestColumn)"
                        use-default-slot
                      >
                        <hite-progress v-if="nestColumn.progress" :stroke-width="14" :percentage="getPerfCellValue(nestScope.row, nestColumn)"></hite-progress>
                        <span v-else>{{ getPerfCellValue(nestScope.row, nestColumn) }}</span>
                      </hite-placeholder>
                    </template>
                    <span v-else-if="nestColumn.type === 'input'">
                      <el-input :readonly="readonly" v-model="nestScope.row[nestColumn.name]" :maxlength="nestColumn.maxlength || 255"></el-input>
                    </span>
                    <span v-else-if="nestColumn.type === 'person'">
                      <hite-placeholder
                        :value="getPersonName(getCellValue(nestScope.row, nestColumn))"
                      />
                    </span>
                    <span v-else-if="nestColumn.type === 'meta'">
                      <hite-placeholder
                        :value="getCellMetaLabel(getCellValue(nestScope.row, nestColumn),nestColumn.metaTemplate)"
                      />
                    </span>
                    <span v-else>
                      <hite-placeholder
                        :value="getCellValue(nestScope.row, nestColumn)"
                      />
                    </span>
                  </template>
                </el-table-column>
              </template>
            </template>
          </el-table-column>
        </template>

        <el-table-column fixed="right"
          v-if="hasOperation"
          :label="config.operation.label || '操作'" :width="actionWidth">
          <template slot-scope="scope">
            <a v-for="(action, index) in rowsActions[scope.$index]" :key="index">
              <hite-button :style="index !== 0 ? 'margin-left:8px' : ''" size="mini" type="text" :icon="action.icon"
                :disabled="action.disabled" :label="action.label" :timeout="action.immediate ? 0 : 1000"
                class="table-action-button"
                @click="onRowAction(scope.row, scope.$index, action.act, action)"
                >
              </hite-button>
            </a>
          </template>
        </el-table-column>
        <template v-slot:empty>
          <div class="no-data" v-show="showEmpty">
            <svg-icon icon-class="noData" class-name="noData" style="width: 120px; height: 120px;"
              v-if="config.showEmptyImg" />
            <p class="no-data-text">暂无数据</p>
          </div>
        </template>
      </el-table>
      <div v-else>
        <div class="no-column"></div>
        <div class="no-data" v-show="showNoColumnEmpty">
          <p class="no-data-text">暂无数据</p>
        </div>
      </div>
    </div>

    <el-row class="its_table_checkCount" v-if="limit > -1 && limit != 1">
      可选{{ limit }}项,已选{{ selection.length }}项</el-row>
  </div>
</template>

<script src="./main.js"></script>

<style lang="scss">
.static-table-container {
  height: 100%;
  .table-wrapper {
    height: 100%;
  }
  .column-drag-row {
    font-size: 16px;
    color: var(--table-column-drag-row-color);
    cursor: move;
  }

  td.router-tool-tip-color {
    color: #18AFFF;

    .router-link {
      cursor: pointer;
    }
  }

  .list-cell {
    margin-left: -12px;
    margin-right: -12px;
    .list-cell-item {
      padding-left: 12px;
      padding-right: 12px;
      height: 37px;
      line-height: 36px;
      border-top: 1px solid var(--header-row-class-name-border-color);
      &:first-child {
        border-top: none;
        line-height: 37px;
      }

      &.list-cell-item__highlight {
        border: 1px solid var(--hite-static-table-list-cell-hl-border-color);
        background-color: var(--hite-static-table-list-cell-hl-bg-color);
        padding-left: 11px;
        padding-right: 11px;
        line-height: 35px;
      }
    }
  }
}
</style>

<style lang="scss" scoped>
::v-deep {
  .column-placeholder {
    color: var(--basic-font-color);
  }
}
</style>
