<template>
  <div class="container session-container">
    <div class="main-wrapper">
      <div class="main-content">
        <div class="main-table-container">
          <div class="btn-group">
            <hite-radio-group v-model="search.mode">
              <hite-radio-button :label="'keywords'" :border="false"
                >模糊搜索</hite-radio-button
              >
              <hite-radio-button :label="'advanced'" :border="false"
                >高级搜索</hite-radio-button
              >
            </hite-radio-group>
            <div style="display: inline-block;margin-left: 8px;" v-on:keyup.enter="onKeywordSearch" v-if="search.mode == 'keywords'">
              <el-input placeholder="关键字查询" v-model="search.keywords" class="input-with-select" v-on:keyup.enter="onKeywordSearch">
                  <div class="search-wrapper" slot="suffix" @click="onKeywordSearch">
                    <svg-icon icon-class="search" class-name="icon-search"/>
                  </div>
              </el-input>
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
                  @change="changeHandle(index, filter.column)"
                >
                </hite-select>
              </hite-col>
              <hite-col :span="4">
                <hite-select
                  v-model="filter.comparison"
                  :enum="'system_comparison'"
                  :ignore="filter.column === 'loginTime'? ['GT','LT','GE','LE','IN','N_I','BT','IS_N','IS_NN', 'LIKE', 'NOT_LIKE']: ['GT','LT','GE','LE','IN','N_I','BT','IS_N','IS_NN']"
                  @change="changeCom(index)"
                >
                </hite-select>
              </hite-col>
              <hite-col :span="10">
                <hite-input v-model="filter.params"></hite-input>
              </hite-col>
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
            <!-- 修改 -->
              <template #row="scope">
                {{ scope.row.loginDuration }}
              </template>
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
    <hite-beeper v-show="false" type="websocket" topics="session_change"
      @beep="init"></hite-beeper>
  </div>
</template>

<script src="./index.js">
</script>
