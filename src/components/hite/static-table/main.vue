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
        :highlight-current-row="config.selectMode == 'single'"
        :height="config.tableHeight && config.tableHeight > 0 ? config.tableHeight : undefined" fit
        :stripe="$$theme == 'light' ? true : false" border lazy :data="value" :default-sort="config.sort"
        @sort-change="sortChange" @current-change="onSingleSelect" @selection-change="onSelectionChange"
        @select-all="onManualSelectAllChange"
        @select="onManualSelectChange"
        @expand-change="expandChange"
        :row-key="rowKey"
        :default-expand-all="config.defaultExpandAll"
        :header-cell-style="headerCellStyle"
        @row-click="rowClick" @row-dblclick="rowDBClick" header-row-class-name="headerRowClassName"
        :header-cell-class-name="headerCellClassNameFun" :cell-style="config.cellStyleFun ? config.cellStyleFun : null"
        :row-class-name="config.selectMode == 'single' ? 'rowClassNameCursorPoint' : 'rowClassName'"
        cell-class-name="cellClassName" :class="['static-table-wrapper', { 'no-hover': noHover }]"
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
          <!-- <el-table-column label="" fixed="left" width="55" v-else-if="config.selectMode == 'single'">
            <template slot-scope="scope">
              <el-radio v-model="selection" :label="scope.row" :disabled="disabled"><i></i></el-radio>
            </template>
          </el-table-column> -->
        </template>
        <template v-for="(column, index) in config.columns">
          <el-table-column :show-overflow-tooltip="column.type != 'input' && column.type != 'template'"
            v-if="!column.hidden || (column.hidden && typeof column.hidden == 'function' && !column.hidden())" :key="index"
            :sortable="column.sortable == 'auto' ? true : (column.sortable == false ? false : 'custom')"
            :sort-method="typeof column.sortMethod === 'function' ? column.sortMethod : void 0"
            :prop="column.name" :fixed="column.fixed" :width="column.widthFixed ? column.width : null"
            :min-width="(column.widthFixed ? 100 : column.width)" :type="column.type == 'expand' ? 'expand' : null"
            :class-name="(column.type === 'router' && !$$dialogOpen) ? 'router-tool-tip-color' : ''">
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
              <span v-if="column.type === Date || column.type === 'Date'">
                <template v-if="__isNotEmpty(showDate(getCellValue(scope.row,column.name),column))">
                  {{ showDate(getCellValue(scope.row,column.name),column) }}
                </template>
                <template v-else>
                  <span class="column-placeholder">--</span>
                </template>
              </span>
              <span v-else-if="column.type === 'enum'">
                <template v-if="__isNotEmpty(getCellValue(scope.row, column.name))">
                  <hite-enum :value="getCellValue(scope.row, column.name)" :enum="column.enum"
                    :options="column.options"></hite-enum>
                </template>
                <template v-else>
                  <span class="column-placeholder">--</span>
                </template>
              </span>
              <span v-else-if="column.type === 'router'">
                <template v-if="__isNotEmpty(getCellValue(scope.row, column.name))">
                  <span class="router-link" @click="linkClick(scope.row, column)">{{ getCellValue(scope.row,
                    column.name) }}</span>
                </template>
                <template v-else>
                  <span class="column-placeholder">--</span>
                </template>
              </span>
              <span v-else-if="column.type === 'template'" class="col-template" style="white-space: nowrap">
                <slot name="row" v-bind:row="scope.row" v-bind:column="column"
                  v-bind:cell="getCellValue(scope.row, column.name)" v-bind:index="scope.rowIndex"></slot>
              </span>
              <span v-else-if="column.type === 'eval'">
                <template v-if="__isNotEmpty(evalCell(scope.row, scope.rowIndex, column.eval, scope))">
                  {{ evalCell(scope.row, scope.rowIndex, column.eval, scope) }}
                </template>
                <template v-else>
                  <span class="column-placeholder">--</span>
                </template>
              </span>
              <span v-else-if="column.type === 'html'">
                <span v-html="evalHtml(scope.row, column.html)"></span>
              </span>
              <template v-else-if="column.type === 'vue'">
                <span :id="column.name + scope.$index">{{ evalVue(scope.row, column, scope.$index) }}</span>
              </template>
              <span v-else-if="column.type === 'text'">
                <template v-if="__isNotEmpty(getCellValue(scope.row, column.name))">
                  {{ getCellValue(scope.row, column.name) }}
                </template>
                <template v-else>
                  <span class="column-placeholder">--</span>
                </template>
              </span>
              <span v-else-if="column.type === 'input'">
                <el-input :readonly="readonly" v-model="scope.row[column.name]"></el-input>
              </span>
              <span v-else-if="column.type === 'person'">
                <template v-if="__isNotEmpty(getPersonName(getCellValue(scope.row, column.name)))">
                  {{ getPersonName(getCellValue(scope.row, column.name)) }}
                </template>
                <template v-else>
                  <span class="column-placeholder">--</span>
                </template>
              </span>
              <span v-else-if="column.type === 'meta'">
                <template v-if="__isNotEmpty(__getMetaLabel(getCellValue(scope.row, column.name),column.metaTemplate))">
                  {{ __getMetaLabel(getCellValue(scope.row, column.name),column.metaTemplate) }}
                </template>
                <template v-else>
                  <span class="column-placeholder">--</span>
                </template>
              </span>
              <span v-else>{{ __isNotEmpty(getCellValue(scope.row, column.name)) ? getCellValue(scope.row, column.name) : "--" }}</span>
            </template>
            <template v-if="column.type == 'nest'">
              <template v-for="nestColumn in column.nestColumns">
                <el-table-column :show-overflow-tooltip="nestColumn.type != 'input' && nestColumn.type != 'template'" :key="nestColumn.name"
                  v-if="!nestColumn.hidden || (nestColumn.hidden && typeof nestColumn.hidden == 'function' && !nestColumn.hidden())"
                  :sortable="nestColumn.sortable == 'auto' ? true : (nestColumn.sortable == false ? false : 'custom')"
                  :prop="nestColumn.name" :fixed="nestColumn.fixed" :width="nestColumn.widthFixed ? nestColumn.width : null"
                  :min-width="(nestColumn.widthFixed ? 100 : nestColumn.width)" :type="nestColumn.type == 'expand' ? 'expand' : null"
                  :class-name="(nestColumn.type === 'router' && !$$dialogOpen) ? 'router-tool-tip-color' : ''"
                >
                  <template slot="header">
                    <hite-tooltip effect="dark" :content="nestColumn.label" :disabled="nestColumn.label == null || nestColumn.label == ''" placement="top-start">
                      <span class="table-header-title">{{ nestColumn.label }}</span>
                    </hite-tooltip>
                    <i style="color: #F56C6C; margin-left: 4px;" v-if="nestColumn.isRequired">*</i>
                  </template>
                  <template slot-scope="nestScope">
                    <template v-if="nestColumn.type === 'expand'">
                      <slot name="expand" v-bind:row="nestScope.row" v-bind:column="nestColumn" v-bind:index="nestScope.rowIndex" />
                    </template>
                    <span v-if="nestColumn.type === Date || nestColumn.type === 'Date'">
                      <template v-if="__isNotEmpty(showDate(getCellValue(nestScope.row,nestColumn.name),nestColumn))">
                        {{ showDate(getCellValue(nestScope.row,nestColumn.name),nestColumn) }}
                      </template>
                      <template v-else>
                        <span class="column-placeholder">--</span>
                      </template>
                    </span>
                    <span v-else-if="nestColumn.type === 'enum'">
                      <template v-if="__isNotEmpty(getCellValue(nestScope.row, nestColumn.name))">
                        <hite-enum :value="getCellValue(nestScope.row, nestColumn.name)" :enum="nestColumn.enum"
                          :options="nestColumn.options"></hite-enum>
                      </template>
                      <template v-else>
                        <span class="column-placeholder">--</span>
                      </template>
                    </span>
                    <span v-else-if="nestColumn.type === 'router'">
                      <template v-if="__isNotEmpty(getCellValue(nestScope.row, nestColumn.name))">
                        <span class="router-link" @click="linkClick(nestScope.row, nestColumn)">{{ getCellValue(nestScope.row,
                          nestColumn.name) }}</span>
                      </template>
                      <template v-else>
                        <span class="column-placeholder">--</span>
                      </template>
                    </span>
                    <span v-else-if="nestColumn.type === 'template'" class="col-template" style="white-space: nowrap">
                      <slot name="row" v-bind:row="nestScope.row" v-bind:column="nestColumn"
                        v-bind:cell="getCellValue(nestScope.row, nestColumn.name)" v-bind:index="nestScope.rowIndex"></slot>
                    </span>
                    <span v-else-if="nestColumn.type === 'eval'">
                      <template v-if="__isNotEmpty(evalCell(nestScope.row, nestScope.rowIndex, nestColumn.eval, nestScope))">
                        {{ evalCell(nestScope.row, nestScope.rowIndex, nestColumn.eval, nestScope) }}
                      </template>
                      <template v-else>
                        <span class="column-placeholder">--</span>
                      </template>
                    </span>
                    <span v-else-if="nestColumn.type === 'html'">
                      <span v-html="evalHtml(nestScope.row, nestColumn.html)"></span>
                    </span>
                    <template v-else-if="nestColumn.type === 'vue'">
                      <span :id="nestColumn.name + nestScope.$index">{{ evalVue(nestScope.row, nestColumn, nestScope.$index) }}</span>
                    </template>
                    <span v-else-if="nestColumn.type === 'text'">
                      <template v-if="__isNotEmpty(getCellValue(nestScope.row, nestColumn.name))">
                        {{ getCellValue(nestScope.row, nestColumn.name) }}
                      </template>
                      <template v-else>
                        <span class="column-placeholder">--</span>
                      </template>
                    </span>
                    <span v-else-if="nestColumn.type === 'input'">
                      <el-input :readonly="readonly" v-model="nestScope.row[nestColumn.name]"></el-input>
                    </span>
                    <span v-else-if="nestColumn.type === 'person'">
                      <template v-if="__isNotEmpty(getPersonName(getCellValue(nestScope.row, nestColumn.name)))">
                        {{ getPersonName(getCellValue(nestScope.row, nestColumn.name)) }}
                      </template>
                      <template v-else>
                        <span class="column-placeholder">--</span>
                      </template>
                    </span>
                    <span v-else-if="nestColumn.type === 'meta'">
                      <template v-if="__isNotEmpty(__getMetaLabel(getCellValue(nestScope.row, nestColumn.name),nestColumn.metaTemplate))">
                        {{ __getMetaLabel(getCellValue(nestScope.row, nestColumn.name),nestColumn.metaTemplate) }}
                      </template>
                      <template v-else>
                        <span class="column-placeholder">--</span>
                      </template>
                    </span>
                    <span v-else>{{ __isNotEmpty(getCellValue(nestScope.row, nestColumn.name)) ? getCellValue(nestScope.row, nestColumn.name) : "--" }}</span>
                  </template>
                </el-table-column>
              </template>
            </template>
          </el-table-column>
        </template>

        <el-table-column fixed="right"
          v-if="showOperation && config.operation && config.operation.actions && config.operation.actions.length > 0"
          :label="config.operation.label || '操作'" :width="actionWidth">
          <template slot-scope="scope">
            <a v-for="(action, index) in activeActions(scope.row, scope.$index)" :key="index">
              <hite-button :style="index !== 0 ? 'margin-left:8px' : ''" size="mini" type="text"
                :icon="action.icon" :disabled="action.disabled" :label="action.label" :permission="action.permission"
                v-if="action.permission != null" :timeout="action.immediate ? 0 : 1000"
                class="table-action-button"
                @click="onRowAction(scope.row, scope.$index, action.act, action)">
              </hite-button>
              <hite-button :style="index !== 0 ? 'margin-left:8px' : ''" size="mini" type="text" :icon="action.icon"
                v-else :disabled="action.disabled" :label="action.label" :timeout="action.immediate ? 0 : 1000"
                class="table-action-button"
                @click="onRowAction(scope.row, scope.$index, action.act, action)">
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
  .el-table__body tr.hover-row>td,
  .el-table__body tr.hover-row.current-row>td,
  .el-table__body tr.hover-row.el-table__row--striped>td,
  .el-table__body tr.hover-row.el-table__row--striped.current-row>td {
    background-color: var(--el-table__body-tr-hover-td-bg);
  }

  td.router-tool-tip-color {
    color: #18AFFF;

    .router-link {
      cursor: pointer;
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
