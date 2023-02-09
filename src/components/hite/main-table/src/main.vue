<template>
    <div class="main-wrapper">
        <div style="padding-bottom: 12px;">
        <el-row ref="filter">
            <el-row>
                <el-col :span="6">
                    <el-radio-group v-model="search.mode">
                        <el-radio-button :label="'keywords'">模糊搜索</el-radio-button>
                        <el-radio-button :label="'advanced'">高级搜索</el-radio-button>
                    </el-radio-group>
                </el-col>
                <el-col :span="6" v-if="search.mode == 'keywords'">
                    <el-input placeholder="关键字查询" v-model="search.keywords" class="input-with-select">
                        <el-button slot="append" icon="el-icon-search" @click="onKeywordSearch"></el-button>
                    </el-input>
                </el-col>
                <el-col :span="12">
                    <slot name="headers"></slot>
                </el-col>
            </el-row>
            <template v-if="search.mode == 'advanced'">
                <el-row v-for="(filter, index) in search.filters" :key="index">
                    <el-col :span="6">
                        <hite-select v-model="filter.column" :options="search.columns">
                        </hite-select>
                    </el-col>
                    <el-col :span="4">
                        <hite-select v-model="filter.comparison" :enum="'system_comparison'">
                        </hite-select>
                    </el-col>
                    <el-col :span="10">
                        <el-input v-model="filter.params"></el-input>
                    </el-col>
                    <el-col :span="4"><i v-if="index == (search.filters.length-1)" class="el-icon-plus" @click="addFilter"></i></el-col>
                </el-row>
                <el-row>
                    <el-button @click="onFilterSearch">确认搜索</el-button>
                </el-row>
            </template>
        </el-row>
        </div>
        <div class="main-content">
        <hite-static-table ref="table" v-model="page" :config="config" :readonly="readonly" @sortChange="onSortChange"
            @current="onCurrent" @rowClick="onRowClick" @rowDBClick="onRowDBClick">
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
            @size-change="onSizeChange" @current-change="onPageNumChange" popper-class="select_bottom"></el-pagination>
            </div>
    </div>
</template>

<script src="./main.js"></script>

<style lang="scss" scoped>

</style>
