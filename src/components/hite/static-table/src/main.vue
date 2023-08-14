<template>
  <el-row>
    <el-row>
      <slot name="headers">
        <div style="display: inline-block; height: 32px;" v-if="$slots.headers != null">
        </div>
      </slot>
    </el-row>

    <div class="table-wrapper">
      <el-table ref="table" style="width: 100%"
        :height="config.tableHeight && config.tableHeight > 0 ? config.tableHeight : undefined" fit
        :stripe="config.stripe" border lazy :data="value" :default-sort="config.sort" @sort-change="sortChange"
        @current-change="onSingleSelect" @selection-change="onSelectionChange" @row-click="rowClick"
        @row-dblclick="rowDBClick" header-row-class-name="headerRowClassName" header-cell-class-name="headerCellClassName"
        row-class-name="rowClassName" cell-class-name="cellClassName" class="static-table-wrapper"
        v-if="config.columns && config.columns.length > 0">
        <template v-if="!readonly">
          <el-table-column type="selection" fixed="left" label width="50" align="center"
            v-if="config.selectMode == 'multi'" :selectable="() => disabled ? false : true">
          </el-table-column>
          <el-table-column label="选择" fixed="left" width="55" v-else-if="config.selectMode == 'single'">
            <template slot-scope="scope">
              <el-radio v-model="selection" :label="scope.row" :disabled="disabled"><i></i></el-radio>
            </template>
          </el-table-column>
        </template>
        <template v-for="(column, index) in config.columns">
          <el-table-column show-overflow-tooltip v-if="column.hidden != true" :key="index"
            :sortable="column.sortable != false" :prop="column.name" :fixed="column.fixed"
            :width="column.widthFixed ? column.width : null" :min-width="(column.widthFixed ? 100 : column.width)"
            :type="column.type == 'expand' ? 'expand' : null">
            <template slot="header">
              {{ column.label }}<i style="color: #F56C6C; margin-left: 4px;" v-if="column.isRequired">*</i>
            </template>
            <template slot-scope="scope">
              <span v-if="column.type === 'expand'">
                <slot name="expand" v-bind:row="scope.row" v-bind:column="column" v-bind:index="scope.rowIndex" />
              </span>
              <span v-if="column.type === Date || column.type === 'Date'">{{ showDate(getCellValue(scope.row,
                column.name),
                column) }}</span>
              <span v-else-if="column.type === 'enum'">
                <hite-enum :value="getCellValue(scope.row, column.name)" :enum="column.enum"
                  :options="column.options"></hite-enum>
              </span>
              <span v-else-if="column.type === 'router'">
                <a @click="linkClick(scope.row, column)" style="color:#18AFFF">{{ getCellValue(scope.row, column.name)
                }}</a>
              </span>
              <span v-else-if="column.type === 'template'">
                <slot name="row" v-bind:row="scope.row" v-bind:column="column"
                  v-bind:cell="getCellValue(scope.row, column.name)" v-bind:index="scope.rowIndex"></slot>
              </span>
              <span v-else-if="column.type === 'eval'">
                {{ evalCell(scope.row, scope.rowIndex, column.eval, scope) }}
              </span>
              <span v-else-if="column.type === 'html'">
                <span v-html="evalHtml(scope.row, column.html)"></span>
              </span>
              <template v-else-if="column.type === 'vue'">
                <span :id="column.name + scope.$index">{{ evalVue(scope.row, column, scope.$index) }}</span>
              </template>
              <span v-else-if="column.type === 'text'">
                {{ getCellValue(scope.row, column.name) }}
              </span>
              <!-- <span v-else-if="column.type === 'ip'">
            <el-col>{{ getCellValue(scope.row, column.name) | ipFormate}}</el-col>
          </span> -->
              <span v-else-if="column.type === 'input'">
                <el-input :readonly="readonly" v-model="scope.row[column.name]"></el-input>
              </span>
              <span v-else-if="column.type === 'person'">{{ getPersonName(getCellValue(scope.row, column.name)) }}</span>
              <span v-else-if="column.type === 'meta'">{{ getMeta(getCellValue(scope.row, column.name), column, scope.row)
              }}</span>
              <span v-else>{{ getCellValue(scope.row, column.name) }}</span>
            </template>
          </el-table-column>
        </template>

        <el-table-column fixed="right"
          v-if="config.operation && config.operation.actions && config.operation.actions.length > 0"
          :label="config.operation.label || '操作'" :width="actionWidth">
          <template slot-scope="scope">
            <el-tooltip effect="dark" :hide-after="2000" placement="top"
              v-for="(action, index) in activeActions(scope.row, scope.$index)" :key="index" :content="action.label"
              :enterable="false">
              <hite-button :style="index !== 0 ? 'margin-left:8px' : ''" size="mini" type="text" :icon="action.icon"
                :disabled="action.disabled" :label="action.label"
                v-if="action.isPermission == 'false' || action.isPermission == false"
                :timeout="action.immediate ? 0 : 1000" @click="onRowAction(scope.row, scope.$index, action.act, action)">
              </hite-button>
              <hite-permission-button :style="index !== 0 ? 'margin-left:8px' : ''" size="mini" type="text"
                :icon="action.icon" :disabled="action.disabled" :label="action.label" :permission="action.permission"
                v-else :timeout="action.immediate ? 0 : 1000"
                @click="onRowAction(scope.row, scope.$index, action.act, action)">
              </hite-permission-button>
            </el-tooltip>
          </template>
        </el-table-column>
        <template v-slot:empty>
          <div class="no-data">
            <svg-icon icon-class="noData" class-name="noData" style="width: 120px; height: 120px;"
              v-if="config.showEmptyImg" />
            <p class="no-data-text">暂无数据</p>
          </div>
        </template>
      </el-table>
      <div v-else>
        <div class="no-column"></div>
        <div class="no-data">
          <p class="no-data-text">暂无数据</p>
        </div>
      </div>
    </div>
  </el-row>
</template>

<script src="./main.js"></script>

<style lang="scss" scoped>
.static-table-wrapper {

  &::before,
  &::after {
    background: var(--static-table-wrapper-border-color);
  }

  ::v-deep {
    border-color: var(--static-table-wrapper-border-color);

    .el-table__empty-block {
      background: var(--el-table__empty-block-bg);
    }

    .el-table__body tr:hover>td {
      background-color: var(--el-table__body-tr-hover-td-bg);
    }

    .el-table__body tr.hover-row>td,
    .el-table__body tr.hover-row.current-row>td,
    .el-table__body tr.hover-row.el-table__row--striped>td,
    .el-table__body tr.hover-row.el-table__row--striped.current-row>td {
      background-color: var(--el-table__body-tr-hover-td-bg);
    }

    .el-table__fixed,
    .el-table__fixed-right {
      height: 100% !important;
    }

    .el-table__fixed::before,
    .el-table__fixed-right::before {
      background-color: var(--static-table-wrapper-border-color);
    }

    td {
      border-color: var(--static-table-wrapper-border-color);
    }

    .headerRowClassName {
      background: var(--header-row-class-name-bg);
      color: var(--header-row-class-name-color);
      font-size: 14px;

      th {
        background: var(--header-row-class-name-bg);
        border-color: var(--header-row-class-name-border-color);
      }
    }

    .headerCellClassName {
      padding: 0;

      .cell {
        height: 40px;
        line-height: 40px;
        padding-left: 12px;
        padding-right: 12px;
      }
    }

    .rowClassName {
      background: var(--row-class-name-bg);
      color: var(--row-class-name-color);
      font-size: 14px;
    }

    .cellClassName {
      border-color: var(--header-row-class-name-border-color);
      padding: 0;
      height: 36px;
      line-height: 36px;

      .cell {
        padding-left: 12px;
        padding-right: 12px;
      }
    }

    .el-table__expanded-cell[class*=cell] {
      padding: 8px 8px 8px 97px;
      background: var(--el-table__expanded-cell-bg);

      &:hover {
        background-color: var(--el-table__expanded-cell-bg) !important;
      }
    }

  }
}

.no-data {
  padding: 36px 0px 20px 0px;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  align-items: center;

  .no-data-text {
    font-size: 14px;
    height: 24px;
    line-height: 24px;
    margin: 11px auto;
  }
}

.no-column {
  height: 40px;
  background: #414654;
}
</style>