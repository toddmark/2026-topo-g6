<template>
  <div class="main-table-container">
    <template v-if="searchBar">
      <div class="btn-group">
        <!-- add form-item because of NMS2-2748 -->
        <el-form v-if="isShowSearchMode" class="btn-group-form" @submit.native.prevent>
          <el-form-item label="" style="margin-bottom: 0;" key="search.mode">
            <hite-radio-group v-model="search.mode" size="small" class="search-header">
              <hite-radio-button :label="'keywords'">模糊搜索</hite-radio-button>
              <hite-radio-button :label="'advanced'">高级搜索</hite-radio-button>
            </hite-radio-group>
          </el-form-item>
        </el-form>
        <!-- add form-item because of NMS2-2748 -->
        <el-form v-if="search.mode == 'keywords'" class="btn-group-form btn-group-form__keywords"
          @submit.native.prevent>
          <el-form-item label="" style="margin-bottom: 0;" key="search.mode.keywords">
            <el-input placeholder="关键字查询" v-model="search.keywords" class="input-with-select search-input"
              @keyup.enter.native="onKeywordSearch">
              <div class="search-suffix" slot="suffix" @click="onKeywordSearch">
                <i class="iconfont" style="width: 14px; height: 14px; opacity: 0.6; filter: alpha(opacity=60);"
                  :style="$$theme == 'dark' ? 'color: #FFFFFF' : 'color: #8C8C8C'">&#xe683;</i>
              </div>
            </el-input>
          </el-form-item>
        </el-form>
        <div class="split-line" v-if="$slots.headers && ifShowSplitLine"></div>
        <slot name="headers"></slot>
        <div v-if="isShowSearchMode && search.mode === 'keywords' && quickFilterCondition" class="header-right-filters float-right">
          <el-popover popper-class="float-right-pop" v-model="quickFilterVisible" placement="bottom" width="240">
            <div class="quick-filter-content">
              <div v-for="(item, index) in quickFilterCondition">
                <p>{{ item[0].label }}</p>
                <hite-checkbox-group v-model="quickFilterForm[item[0].name]" @change="quickFilterChange">
                  <hite-row>
                    <hite-col :key="option.id" v-for="(option, optionIndex) in item[1]" :span="12">
                      <hite-checkbox :label="option.value">{{ option.label }}</hite-checkbox>
                    </hite-col>
                  </hite-row>
                </hite-checkbox-group>
                <el-divider v-if="index !== quickFilterCondition.length - 1" class="divider"></el-divider>
              </div>
            </div>
            <hite-button-group slot="reference">
              <el-button @click.stop="openQuickFilter" type="primary">筛选({{ quickFilterNums }})<i
                  class="el-icon-arrow-down el-icon--right"></i></el-button>
              <el-button @click.stop="clearQuickFilter" type="primary" icon="el-icon-close"></el-button>
            </hite-button-group>
          </el-popover>
        </div>
        <div class="headers-right">
          <slot name="headers-right"></slot>
          <el-button
            v-if="isShowSnapshot"
            class="icon-button"
            key="snapshot"
            title="快照"
            :loading="snapshotLoading"
            @click="snapshot"
            ><i v-if="!snapshotLoading" class="iconfont"
              >&#xe70d;</i
            ></el-button
          >
        </div>
      </div>
      <!-- add form-item because of NMS2-2748 -->
      <el-form v-if="search.mode == 'advanced'" @submit.native.prevent>
        <el-form-item label="" style="margin-bottom: 0;" key="search.mode.advanced">
          <div class="filter-group">
            <el-row v-for="(filter, index) in search.filters" :key="index" :gutter="20">
              <!-- select column start -->
              <el-col :span="6">
                <hite-select v-model="filter.column" :options="advancedColumns" first
                  @change="(val) => changeHandle(index, val, filter)">
                </hite-select>
              </el-col>
              <!-- select column end -->

              <!-- comparison start -->
              <div v-if="filter.column && filter.enumMultiple">
                <el-col :span="4">
                  <hite-select v-model="filter.comparison"
                    :options="[{ value: 'LIKE', label: '包含' }, { value: 'NOT_LIKE', label: '不包含' }]"
                    @change="changeCom({ index, filter })" first>
                  </hite-select>
                </el-col>
              </div>
              <div
                v-else-if="(enumMap[filter.column] != undefined && enumMap[filter.column] != '') || (optionMap[filter.column] != undefined && optionMap[filter.column] != '') || filter.meta">
                <el-col :span="4">
                  <hite-select v-model="filter.comparison" :enum="'meta_comparison'"
                    @change="changeCom({ index, filter })" first>
                  </hite-select>
                </el-col>
              </div>
              <div v-else-if="filter.type === 'organization'">
                <el-col :span="4">
                  <hite-select v-model="filter.comparison" :options="[
                    { value: 'EQ', label: '等于' },
                    { value: 'IS_N', label: '不等于' },
                  ]" @change="changeCom({ index, filter })" first>
                  </hite-select>
                </el-col>
              </div>

              <div v-else-if="filter.column && filter.isBoolean">
                <el-col :span="4">
                  <hite-select v-model="filter.comparison" :options="[{ value: 'EQ', label: '等于' }]"
                    @change="changeCom({ index, filter })" first>
                  </hite-select>
                </el-col>
              </div>
              <div v-else>
                <el-col :span="4">
                  <hite-select v-model="filter.comparison"
                    :options="getComparisonOptions({ filter })"
                    :ignore="getSystemComparisonIgnore({ filter })"
                    @change="changeCom({ index, filter })" first>
                  </hite-select>
                </el-col>
              </div>
              <!-- comparison end -->

              <div v-if="enumMap[filter.column] != undefined && enumMap[filter.column] != ''">
                <el-col :span="10">
                  <hite-select v-if="filter.comparison == 'IN' || filter.comparison == 'N_I'" v-model="filter.params"
                    :enum="enumMap[filter.column]" :multiple="true"></hite-select>
                  <hite-select v-else v-model="filter.params" :enum="enumMap[filter.column]"></hite-select>
                </el-col>
              </div>
              <div v-else-if="filter.column && filter.meta">
                <el-col :span="10">
                  <resource-meta v-model="filter.params" :root="meta" :ignore="ignore"
                    :containRoot="filter.containRoot"></resource-meta>
                </el-col>
              </div>
              <div v-else-if="filter.column && filter.type === 'organization'">
                <el-col :span="10">
                  <hite-organization v-model="filter.params" clearable></hite-organization>
                </el-col>
              </div>
              <div v-else-if="optionMap[filter.column] != undefined && optionMap[filter.column] != ''">
                <el-col :span="10">
                  <hite-select v-if="filter.comparison == 'IN' || filter.comparison == 'N_I'" v-model="filter.params"
                    :options="optionMap[filter.column]" :multiple="true"></hite-select>
                  <hite-select v-else v-model="filter.params" :options="optionMap[filter.column]"></hite-select>
                </el-col>
              </div>
              <div v-else-if="filter.column && filter.isBoolean">
                <el-col :span="10">
                  <hite-select v-model="filter.params"
                    :options="[{ value: true, label: '是' }, { value: false, label: '否' }]">
                  </hite-select>
                </el-col>
              </div>
              <div v-else-if="filter.comparison.toUpperCase() == 'IS_N' || filter.comparison.toUpperCase() == 'IS_NN'">
                <el-col :span="10">
                </el-col>
              </div>
              <div v-else-if="filter.comparison.toUpperCase() == 'BT'">
                <template v-if="IfTypeIsDate(filter.type)">
                  <el-col :span="10">
                    <el-date-picker :value="[filter.paramsFR, filter.paramsBC]" type="datetimerange"
                      :picker-options="dateRangePickerOptions" range-separator="至" start-placeholder="开始日期"
                      end-placeholder="结束日期" value-format="yyyy-MM-dd HH:mm:ss" align="right"
                      @input="(value) => handleDatePickerRangeChange({ value, filter, index })">
                    </el-date-picker>
                  </el-col>
                </template>
                <template v-else>
                  <el-col :span="5">
                    <el-input v-model="filter.paramsFR" @keyup.enter.native="onFilterSearch"></el-input>
                  </el-col>
                  <el-col :span="5">
                    <el-input v-model="filter.paramsBC" @keyup.enter.native="onFilterSearch"></el-input>
                  </el-col>
                </template>
              </div>
              <div v-else-if="filter.comparison.toUpperCase() == 'IN' || filter.comparison.toUpperCase() == 'N_I'">
                <el-col :span="5">
                  <el-select v-model="filter.paramsArr" multiple filterable allow-create default-first-option
                    placeholder="请输入并回车">
                  </el-select>
                </el-col>
              </div>
              <div v-else>
                <el-col :span="10">
                  <el-input v-model="filter.params" @keyup.enter.native="onFilterSearch"></el-input>
                </el-col>
              </div>
              <el-col :span="4">
                <i v-if="index === (search.filters.length - 1)" class="add-row el-icon-plus" @click="addFilter"></i>
                <i v-if="search.filters.length !== 1" class="add-row el-icon-minus" @click="delFilter(index)"></i>
              </el-col>
            </el-row>
          </div>
        </el-form-item>
      </el-form>
      <div class="search-group" v-if="search.mode == 'advanced'">
        <hite-button @click="onFilterSearch">确认搜索</hite-button>
      </div>
    </template>
    <div class="table-content">
      <hite-static-table ref="table" :adaptive="adaptive" :forceShowOperation="forceShowOperation" v-model="page"
        :config="config" :readonly="readonly" @sortChange="onSortChange" :sortable="sortable" @current="onCurrent"
        @current-change="onCurrentChange" @rowClick="onRowClick" @rowDBClick="onRowDBClick"
        @selectionChange="onSelectionChange" :showOperation="showOperation" :highlight-current-row="highlightCurrentRow"
        @rank-change="rankChange" @expand-change="expandChange" @list-cell-click="listCellClick">
        <template v-slot:row="{ row, column, index }">
          <slot name="row" v-bind:row="row" v-bind:column="column" v-bind:index="index"></slot>
        </template>
        <template v-slot:expand="{ row, column, index }">
          <div>
            <slot name="expand" v-bind:row="row" v-bind:column="column" v-bind:index="index"></slot>
          </div>
        </template>
      </hite-static-table>
    </div>
    <div class="pagination" v-show="config.total > 0">
      <el-pagination :key="$$random" ref="pagination" :page-sizes="$$pageSizes"
        :layout="paginationBrief ? 'total, sizes, prev, pager, next' : 'total, sizes, prev, pager, next, jumper'"
        :current-page.sync="config.pageNum" :page-size="config.pageSize" :total="config.total" :small="paginationBrief"
        @size-change="onSizeChange" @current-change="onPageNumChange" style="position: absolute;"
        popper-class="select_bottom">
      </el-pagination>
    </div>
    <hite-beeper v-if="config.refresh != null" :type="config.refresh.type" :timeout="config.refresh.timeout"
      :topics="config.refresh.topics" @beep="reloadData"></hite-beeper>
  </div>
</template>

<script src="./main.js"></script>

<style lang="scss" scoped>
.quick-filter-content {
  padding: 16px;
}
</style>
<style lang="scss"></style>
