<template>
  <div class="table-wrapper">
    <template v-if="searchBar">
      <div class="btn-group">
        <el-radio-group v-model="search.mode">
          <el-radio-button :label="'keywords'" :border="false">模糊搜索</el-radio-button>
          <el-radio-button :label="'advanced'" :border="false">高级搜索</el-radio-button>
        </el-radio-group>
        <div style="display: inline-block;margin-left: 8px;" v-on:keyup.enter="onKeywordSearch" v-if="search.mode == 'keywords'">
          <el-input placeholder="关键字查询" v-model="search.keywords" class="input-with-select" v-on:keyup.enter="onKeywordSearch">
              <div class="search-wrapper" slot="suffix" @click="onKeywordSearch">
                <svg-icon icon-class="search" class-name="icon-search"/>
              </div>
          </el-input>
        </div>
        <div class="split-line"></div>
        <div class="header-wrapper clearfix">
          <slot name="headers"></slot>
        </div>
      </div>
      <div class="filter-group" v-if="search.mode == 'advanced'">
        <el-row v-for="(filter, index) in search.filters" :key="index"  :gutter="20">
          <el-col :span="6">
            <hite-select v-model="filter.column" :options="search.columns" first @change="changeHandle(index, filter.column)">
            </hite-select>
          </el-col>
  
          <div v-if="(enumMap[filter.column] != undefined && enumMap[filter.column] != '') || filter.meta" >
            <el-col :span="4">
              <hite-select v-model="filter.comparison" :enum="'system_comparison'" :ignore="['GT','LT','GE','LE','LIKE','NOT_LIKE','BT','IS_N','IS_NN']"  @change="changeCom(index)" first>
              </hite-select>
            </el-col>
          </div>
  
          <div v-else-if="filter.column && filter.isBoolean" >
            <el-col :span="4">
              <hite-select v-model="filter.comparison" :options="[{value: 'EQ', label: '等于'}]"  @change="changeCom(index)" first>
              </hite-select>
            </el-col>
          </div>
          <div v-else>
            <el-col :span="4">
              <hite-select v-model="filter.comparison" :enum="'system_comparison'" @change="changeCom(index)" first>
              </hite-select>
            </el-col>
          </div>
  
          <div v-if="enumMap[filter.column] != undefined && enumMap[filter.column] != ''" >
            <el-col :span="10">
              <hite-select
                v-model="filter.params"
                :enum="enumMap[filter.column]"
              ></hite-select>
            </el-col>
          </div>
          <div v-else-if="filter.column && filter.meta" >
            <el-col :span="10">
              <resource-meta
                v-model="filter.params"
              ></resource-meta>
            </el-col>
          </div>
          <div v-else-if="optionMap[filter.column] != undefined && optionMap[filter.column] != ''" >
            <el-col :span="10">
              <hite-select
                v-model="filter.params"
                :options="optionMap[filter.column]"
              ></hite-select>
            </el-col>
          </div>
          <div v-else-if="filter.column && filter.isBoolean" >
            <el-col :span="10">
              <hite-select v-model="filter.params" :options="[{value: true, label: '是'}, {value: false, label: '否'}]">
              </hite-select>
            </el-col>
          </div>
          <div v-else-if="filter.comparison.toUpperCase() == 'IS_N' || filter.comparison.toUpperCase() == 'IS_NN' " >
            <el-col :span="10">
            </el-col>
          </div>
          <div v-else-if="filter.comparison.toUpperCase() == 'BT'" >
            <el-col :span="5">
              <el-input v-model="filter.paramsFR"></el-input>
            </el-col>
            <el-col :span="5">
              <el-input v-model="filter.paramsBC"></el-input>
            </el-col>
          </div>
          <div v-else-if="filter.comparison.toUpperCase() == 'IN' || filter.comparison.toUpperCase() == 'N_I' " >
            <el-col :span="5">
              <el-select
                v-model="filter.paramsArr"
                multiple
                filterable
                allow-create
                default-first-option
                placeholder="请输入并回车">
              </el-select>
            </el-col>
          </div>
          <div v-else>
            <el-col :span="10">
              <el-input v-model="filter.params"></el-input>
            </el-col>
          </div>
          <el-col :span="4">
            <i v-if="index === (search.filters.length-1)" class="add-row el-icon-plus" @click="addFilter"></i>
            <i v-if="search.filters.length !== 1" class="add-row el-icon-minus" @click="delFilter(index)"></i>
          </el-col>
        </el-row>
      </div>
      <div class="search-group" v-if="search.mode == 'advanced'">
        <hite-button type="primary" @click="onFilterSearch">确认搜索</hite-button>
      </div>
    </template>
    <div class="table-content">
      <hite-static-table ref="table" v-model="page" :config="config" :readonly="readonly" @sortChange="onSortChange"
          @current="onCurrent" @rowClick="onRowClick" @rowDBClick="onRowDBClick" @selectionChange="onSelectionChange">
          <template v-slot:row="{ row, column, index }">
              <div>
                  <slot name="row" v-bind:row="row" v-bind:column="column" v-bind:index="index"></slot>
              </div>
          </template>
      </hite-static-table>
    </div>
    <div class="pagination">
      <el-pagination ref="pagination" :page-sizes="[10, 20, 50, 100]" layout="total, sizes, prev, pager, next, jumper"
            :current-page.sync="config.pageNum" :page-size="config.pageSize" :total="config.total"
          @size-change="onSizeChange" @current-change="onPageNumChange" popper-class="select_bottom">
      </el-pagination>
    </div>
    <hite-beeper v-if="config.refresh != null" :type="config.refresh.type" :timeout="config.refresh.timeout" :topics="config.refresh.topics"
      @beep="reloadData"></hite-beeper>
  </div>
</template>

<script src="./main.js"></script>

<style lang="scss" scoped>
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
      height: 100%;
      padding: 0 8px;
      margin-right: -8px;
    }
    .el-radio-group {
      border-radius: 4px;
      border: 1px solid #495778;
      background: #2C303B;
      padding: 2px;
    }
    .el-radio-button {

      ::v-deep .el-radio-button__inner {
        color: #fff;
        background: transparent;
        opacity: 0.6;
        border-radius: 2px;
        border: 0 none;
        font-size: 14px;
        height: 26px;
        line-height: 26px;
        padding: 0 15px;
      }
      &.is-active {
        ::v-deep .el-radio-button__inner {
          background: var(--bg-color);
          color: var(--text-color);
          opacity: 1;
          font-size: 14px;
          height: 26px;
          line-height: 26px;
          padding: 0 15px;
        }
      }
    }
    .split-line {
      display: inline-block;
      width: 1px;
      height: 16px;
      margin-left: 8px;
      margin-right: 8px;
      background: #3D4355;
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
    height: 41px;
    padding-top: 1px;
    padding: 0px 24px;
    // border-top: 1px solid #3D4355;
    display: flex;
    align-items: center;
    justify-content: flex-end;
    &::before {
      content: '';
      height: 1px;
      position: absolute;
      bottom: 41px;
      left: 0px;
      right: 0px;
      background: #3D4355;
    }
  }


  ::v-deep {
  .el-tag.el-tag--info {
    box-sizing: border-box;
    border-color: transparent;
    margin: 0;
    margin-left: 6px;
    padding-left: 8px;
    padding-right: 8px;
    height: 24px;
    line-height: 24px;
    background-color: #414654;
    display: flex;
    max-width: 100%;
    align-items: center;
    border-radius: 4px 4px 4px 4px;
    .el-select__tags-text {
      font-size: 14px;
      font-weight: 400;
      color: #39ADFF;
      line-height: 24px;
    }
    .el-icon-close {
      right: 0;
      top: 1px;
      margin-left: 6px;
    }
  }


}

}
</style>
