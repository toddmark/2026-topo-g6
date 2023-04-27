<template>
  <div class="container session-container">
    <div class="main-wrapper">
      <div class="main-content">
        <div class="table-wrapper">
          <div class="btn-group">
            <hite-radio-group v-model="search.mode">
              <hite-radio-button :label="'keywords'" :border="false"
                >模糊搜索</hite-radio-button
              >
              <hite-radio-button :label="'advanced'" :border="false"
                >高级搜索</hite-radio-button
              >
            </hite-radio-group>
            <div
              style="display: inline-block; margin-left: 8px"
              v-on:keyup.enter="onKeywordSearch"
              v-if="search.mode == 'keywords'"
            >
              <hite-input
                placeholder="关键字查询"
                v-model="search.keywords"
                class="input-with-select"
                v-on:keyup.enter="onKeywordSearch"
              >
                <svg-icon
                  icon-class="search"
                  slot="suffix"
                  class-name="icon-search"
                />
              </hite-input>
            </div>
            <div class="split-line"></div>
            <div class="header-wrapper clearfix">
              <!-- 修改 -->
              <hite-permission-button
                type="primary"
                permission="sso:session:del"
                @click="sessionExitAll"
                >强制退出</hite-permission-button
              >
            </div>
          </div>
          <div class="filter-group" v-if="search.mode == 'advanced'">
            <hite-row
              v-for="(filter, index) in search.filters"
              :key="index"
              :gutter="20"
            >
              <hite-col :span="6">
                <hite-select
                  v-model="filter.column"
                  :options="search.columns"
                  first
                >
                </hite-select>
              </hite-col>
              <hite-col :span="4">
                <hite-select
                  v-model="filter.comparison"
                  :enum="'system_comparison'"
                  :ignore="['GT','LT','GE','LE','IN','N_I','BT','IS_N','IS_NN']"
                  @change="changeHandle(index)"
                >
                </hite-select>
              </hite-col>
              <hite-col :span="10">
                <hite-input v-model="filter.params"></hite-input>
              </hite-col>
              <!-- <div
                v-if="
                  filter.comparison.toUpperCase() == 'IS_N' ||
                  filter.comparison.toUpperCase() == 'IS_NN'
                "
              >
                <hite-col :span="10"> </hite-col>
              </div>
              <div v-else-if="filter.comparison.toUpperCase() == 'BT'">
                <hite-col :span="5">
                  <hite-input v-model="filter.paramsFR"></hite-input>
                </hite-col>
                <hite-col :span="5">
                  <hite-input v-model="filter.paramsBC"></hite-input>
                </hite-col>
              </div>
              <div
                v-else-if="
                  filter.comparison.toUpperCase() == 'IN' ||
                  filter.comparison.toUpperCase() == 'N_I'
                "
              >
                <hite-col :span="5">
                  <el-select
                    v-model="filter.paramsArr"
                    multiple
                    filterable
                    allow-create
                    default-first-option
                    placeholder="请输入并回车"
                  >
                  </el-select>
                </hite-col>
              </div>
              <div v-else>
                <hite-col :span="10">
                  <hite-input v-model="filter.params"></hite-input>
                </hite-col>
              </div> -->
              <hite-col :span="4">
                <i
                  v-if="index === search.filters.length - 1"
                  class="add-row el-icon-plus"
                  @click="addFilter"
                ></i>
                <i
                  v-if="search.filters.length !== 1"
                  class="add-row el-icon-minus"
                  @click="delFilter(index)"
                ></i>
              </hite-col>
            </hite-row>
          </div>
          <div class="search-group" v-if="search.mode == 'advanced'">
            <hite-button type="primary" @click="onFilterSearch"
              >确认搜索</hite-button
            >
          </div>
          <div class="table-content">
            <hite-static-table
              ref="table"
              v-model="page"
              :config="config"
              @sortChange="onSortChange"
              @current="onCurrent"
              @rowClick="onRowClick"
              @rowDBClick="onRowDBClick"   
            >
            <!-- :rowkey="isUpdate" -->
              <template #row="scope">
                {{ scope.row.loginDuration }}
              </template>
              <!-- <template #row="{row}">
                {{ addLoginDuration(row) }}
              </template> -->
              <!-- <template #row >
                {{ addLoginDuration }}
              </template> -->
            </hite-static-table>
          </div>
          <div class="pagination" v-if="page && config.total > 10">
            <hite-pagination
              ref="pagination"
              :page-sizes="[10, 20, 50, 100]"
              layout="total, sizes, prev, pager, next, jumper"
              :current-page.sync="config.pageNum"
              :page-size="config.pageSize"
              :total="config.total"
              @size-change="onSizeChange"
              @current-change="onPageNumChange"
              popper-class="select_bottom"
            >
            </hite-pagination>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
  
  <script src="./index.js">
</script>
  
  <style lang="scss" scoped>
.session-container {
  .table-wrapper {
    height: 100%;
    display: flex;
    flex-direction: column;
    border: 1px solid transparent;
    .btn-group {
      margin-bottom: 10px;
      font-size: 0;
      > div {
        vertical-align: middle;
      }
      .input-with-select {
        width: 400px;
      }
      .search-wrapper {
        cursor: pointer;
        padding: 0 8px;
        margin-right: -8px;
      }
      .el-radio-group {
        border-radius: 4px;
        border: 1px solid #495778;
        background: #2c303b;
        padding: 2px;
      }
      .el-radio-button {
        ::v-deep .el-radio-button__inner {
          color: #fff;
          background: transparent;
          opacity: 0.6;
          border-radius: 2px;
          border: 0 none;
        }
        &.is-active {
          ::v-deep .el-radio-button__inner {
            background: #147bf4;
            opacity: 1;
          }
        }
      }
      .split-line {
        display: inline-block;
        width: 1px;
        height: 16px;
        margin-left: 8px;
        margin-right: 8px;
        background: #3d4355;
      }
      .header-wrapper {
        display: inline-block;
        .el-button {
          float: left;
          height: 32px;
        }
        .el-button + .el-button {
          margin-left: 8px;
        }
      }
    }
    .search-group {
      margin: 10px 0;
      .el-button {
        height: 32px;
      }
    }
    .filter-group {
      .el-row {
        margin-top: 8px;
        .add-row {
          height: 32px;
          width: 32px;
          line-height: 32px;
          color: #fff;
          font-weight: 600;
          text-align: center;
          font-size: 14px;
          border-radius: 4px 4px 4px 4px;
          border: 1px solid #495778;
          cursor: pointer;
        }
      }
    }
    .table-content {
      flex: 1;
      overflow: auto;
      .content {
        padding: 24px 79px 0px 20px;
      }
    }
    .pagination {
      padding: 0px 24px;
      margin-top: 10px;
      // border-top: 1px solid #3D4355;
      display: flex;
      justify-content: flex-end;
      &::before {
        content: "";
        height: 1px;
        position: absolute;
        bottom: 48px;
        left: 0px;
        right: 0px;
        background: #3d4355;
      }
    }
  }
}
</style>