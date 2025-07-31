<template>
  <div class="sampling-table">
    <div class="sampling-table-title">{{ title }}</div>
    <div class="sampling-table-content">
      <hite-static-table :config="tableConfig" :value="data" :border="false">
        <template slot-scope="scope" slot="row">
          <template v-if="__isNotEmpty(scope.row[scope.column.name])">
            <span :class="getStatusColor(scope.row[scope.column.name])">{{
              scope.row[scope.column.name] ? "正常" : "故障"
            }}</span>
          </template>
          <template v-else>
            <span class="column-placeholder">--</span>
          </template>
        </template>
      </hite-static-table>
    </div>
  </div>
</template>

<script src="./index.js"></script>

<style lang="scss" scoped>
.sampling-table {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  .sampling-table-title {
    font-weight: bold;
    font-size: 20px;
    line-height: 28px;
    text-align: left;
    font-style: normal;
    text-transform: none;
    color: #ffffff;
  }
  .sampling-table-content {
    margin-top: 4px;
    flex: 1;
  }
}

::v-deep {
  .static-table-container {
    .table-wrapper > .static-table-wrapper .headerCellClassName .cell {
      height: 40px;
      line-height: 40px;
      padding-left: 21px;
    }
    .table-wrapper > .static-table-wrapper .cellClassName .cell {
      height: 40px;
      line-height: 40px;
      padding-left: 21px;
    }
  }

  .el-table td.el-table__cell {
    border-bottom: none;
  }

  .static-table-container > .table-wrapper > .static-table-wrapper {
    background: unset;
  }

  .static-table-container
    > .table-wrapper
    > .static-table-wrapper
    .headerRowClassName,
  .static-table-container
    > .table-wrapper
    > .static-table-wrapper
    thead.is-group
    .headerRowClassName {
    background: unset;
    th {
      background: rgba(149, 211, 246, 0.23);
      border: none;
      color: #ffffff;
    }
  }

  .el-table--striped
    .el-table__body
    tr.el-table__row--striped
    td.el-table__cell {
    background: rgba(149, 211, 246, 0.23);
  }

  div.static-table-container
    > .table-wrapper
    > .static-table-wrapper:not(.no-hover)
    > .el-table__body-wrapper
    > .el-table__body
    > tbody
    > tr:not(.current-row):hover
    > td:not(.el-table__expanded-cell) {
    background: rgba(149, 211, 246, 0.23);
  }

  .static-table-container
    > .table-wrapper
    > .static-table-wrapper
    .rowClassName {
    background: none;
    color: #ffffff;
  }

  .hite-placeholder-value {
    color: #ffffff;
  }

  .static-table-container > .table-wrapper > .static-table-wrapper::before,
  .static-table-container > .table-wrapper > .static-table-wrapper::after {
    background: transparent;
  }

  .el-table--scrollable-y .el-table__body-wrapper {
    &::-webkit-scrollbar {
      /*整体设置*/
      display: none;
    }
  }
}

.green-status-column {
  color: #1fe54b;
}

.red-status-column {
  color: #ff3939;
}
</style>
