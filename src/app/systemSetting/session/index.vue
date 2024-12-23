<template>
  <div class="container session-container">
    <div class="main-wrapper">
      <div class="main-content">
        <div class="main-table-container">
          <div class="btn-group">
            <el-form class="btn-group-form" @submit.native.prevent>
              <el-form-item label="" style="margin-bottom: 0;" key="search.mode">
                <hite-radio-group v-model="search.mode" size="small" class="search-header">
                  <hite-radio-button :label="'keywords'" :border="false">模糊搜索</hite-radio-button>
                  <hite-radio-button :label="'advanced'" :border="false">高级搜索</hite-radio-button>
                </hite-radio-group>
              </el-form-item>
            </el-form>
            <el-form v-if="search.mode == 'keywords'" class="btn-group-form" @submit.native.prevent>
              <el-form-item label="" style="margin-bottom: 0;" key="search.mode.keywords">
                <div style="display: inline-block;margin-left: 8px;" v-on:keyup.enter="onKeywordSearch" v-if="search.mode == 'keywords'">
                  <el-input placeholder="关键字查询" v-model="search.keywords" class="input-with-select search-input" v-on:keyup.enter="onKeywordSearch">
                    <div class="search-suffix" slot="suffix" @click="onKeywordSearch">
                      <i class="iconfont" style="width: 14px; height: 14px; opacity: 0.6; filter: alpha(opacity=60);" :style=" $$theme == 'dark'? 'color: #FFFFFF': 'color: #8C8C8C'">&#xe683;</i>
                    </div>
                  </el-input>
                </div>
              </el-form-item>
            </el-form>
            <div v-if="ifAdministrator" class="split-line"></div>
            <div class="header-wrapper clearfix">
              <!-- 修改 -->
              <hite-button
                v-if="ifAdministrator"
                @click="sessionExitAll"
                >强制退出</hite-button
              >
            </div>
          </div>
          <el-form v-if="search.mode == 'advanced'" @submit.native.prevent>
            <el-form-item label="" style="margin-bottom: 0;" key="search.mode.advanced">
              <div class="filter-group" v-if="search.mode == 'advanced'">
                <el-row
                  v-for="(filter, index) in search.filters"
                  :key="index"
                  :gutter="20"
                >
                  <el-col :span="6">
                    <hite-select
                      v-model="filter.column"
                      :options="search.columns"
                      first
                      @change="(val) => changeHandle(index, val, filter)"
                    >
                    </hite-select>
                  </el-col>
                  <div>
                    <el-col :span="4">
                      <hite-select
                        v-model="filter.comparison"
                        :enum="'system_comparison'"
                        :ignore="filter.column === 'loginTime'? ['GT','LT','GE','LE','IN','N_I','BT','IS_N','IS_NN', 'LIKE', 'NOT_LIKE']: (!filter.type || filter.type == 'text')?['IS_N', 'IS_NN']: ['GT','LT','GE','LE','IN','N_I','BT','IS_N','IS_NN']"
                        @change="changeCom(index)"
                        first
                      >
                      </hite-select>
                    </el-col>
                  </div>
                  <el-col :span="10">
                    <el-input v-model="filter.params"></el-input>
                  </el-col>
                  <el-col :span="4">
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
                  </el-col>
                </el-row>
              </div>
            </el-form-item>
          </el-form>
          <div class="search-group" v-if="search.mode == 'advanced'">
            <hite-button @click="onFilterSearch"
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
            <el-pagination
              ref="pagination"
              :page-sizes="[15, 30, 50, 100]"
              layout="total, sizes, prev, pager, next, jumper"
              :current-page.sync="config.pageNum"
              :page-size="config.pageSize"
              :total="config.total"
              @size-change="onSizeChange"
              @current-change="onPageNumChange"
              popper-class="select_bottom"
            >
            </el-pagination>
          </div>
        </div>
      </div>
    </div>
    <SessionSum ref="sessionSumDialog" />
    <hite-beeper type="websocket" topics="session_change" @beep="init"></hite-beeper>
  </div>
</template>

<script src="./index.js">
</script>

<style lang="scss" scoped>
.btn-group-form {
  display: inline-block;
  vertical-align: middle;
}
</style>
