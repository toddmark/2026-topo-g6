<template>
  <div class="snap-shot-table-container">
    <div class="wd-table-wrapper">
      <div class="wd-table-content" ref="wd-table-content">
        <hite-static-table
          ref="multiTable"
          :value="pageCopy.slice((tableConfig.pageNum - 1) * tableConfig.pageSize, tableConfig.pageNum * tableConfig.pageSize)"
          :config="tableConfig"
          @sortChange="sortChange"
        >
        </hite-static-table>
      </div>
      <div class="pagination">
        <el-pagination
          @size-change="multiHandleSizeChange"
          @current-change="multiHandleCurrentChange"
          :current-page.sync="tableConfig.pageNum"
          small
          :page-sizes="pageSizes"
          :page-size="tableConfig.pageSize"
          layout="total, sizes, prev, pager, next"
          :total="tableConfig.total"
          popper-class="select_bottom"
        >
        </el-pagination>
      </div>
    </div>
  </div>
</template>
<script>
   import { pageSizes } from '@/app/home/common/index.js'

   export default {
    name: 'tableChart',
    components: {
    },
    props: {
      data: {
        type: Object
      },
    },
    data() {
      return {
        pageSizes: pageSizes,
        tableConfig: {
          selectMode: false,
          columns:[],
          tableHeight: undefined,
          sort: {},
          pageNum: 1,
          pageSize: 10,
        },
        page: [],
        pageCopy: [],
        orderColName: null,
        orderRank: null,
      }
    },
    mounted() {
      this.init()
    },
    methods: {
      init() {
        this.repaitTable()
        this.$nextTick(() => {
          if(this.$refs['wd-table-content']) {
            const tableHeight = this.$refs['wd-table-content'].clientHeight
            this.tableConfig.tableHeight = tableHeight
          }
        })
      },
      repaitTable() {
        this.tableConfig.columns = this.data.items.map(item => {
          let label = item.label
          if(item.unit) {
            label += '(' + item.unit + ')'
          }       
          return {
            name: item.name, 
            label: label, 
            width: 100,
            type: item.dataType === 'enum'? 'enum': 'String',
            enum: item.dict? item.dict: '',
            sortable:"auto"
          }
        })
        if(this.data.indicatorDataList != null && this.data.indicatorDataList.length > 0) {
          this.page = this.data.indicatorDataList
          this.pageCopy = JSON.parse(JSON.stringify(this.page))
          this.tableConfig.total = this.page.length
        } else {
          this.page = []
          this.pageCopy = []
          this.tableConfig.total = 0
          this.tableConfig.sort = {}
        }
      },
      sortChange(sort) {
        if(!sort) {
          return
        }
        this.orderColName = sort.column
        this.orderRank = sort.order
        this.orderPage(this.orderColName, this.orderRank)
      },
      orderPage(orderColName, orderRank) {
        if(this.pageCopy.length > 0) {
          this.pageCopy.sort((a, b) => {
            if(orderRank === 'desc') {
              if(Number.isNaN(Number(b[orderColName]))) {
                return (b[orderColName] + '').localeCompare(a[orderColName] + '')
              } else {
                return b[orderColName] - a[orderColName]
              }
            } else {
              if(Number.isNaN(Number(a[orderColName]))) {
                return (a[orderColName] + '').localeCompare(b[orderColName] + '')
              } else {
                return a[orderColName] - b[orderColName]
              }
            }
          })
        } 
      },
      multiHandleSizeChange(val) {
        this.tableConfig.pageSize = val;
        this.tableConfig.pageNum = 1;
      },
      multiHandleCurrentChange(val) {
        this.tableConfig.pageNum = val
      },
    }
  }
</script>
<style lang="scss" scoped>
  .snap-shot-table-container {
    width: 100%;
    height: 100%;
    max-height: 470px;
    margin: 0 auto;
    background: var(--dashboard-chart-bg);
    display: flex;
    flex-direction: column;
    .wd-table-wrapper {
      height: 100%;
      overflow: hidden;
      padding-left: 8px;
      padding-right: 8px;
      padding-top: 8px;
      border: 1px solid transparent;
      display: flex;
      flex-direction: column;
      position: relative;
      .wd-table-content {
        flex: 1;
        overflow: hidden;
        border: 1px solid var(--static-table-wrapper-border-color);
        ::v-deep .static-table-container {
          margin-right: -1px;
          .static-table-wrapper{
            border: 0 none;
            &::before, &::after {
              height: 0;
            }
          }
        }
      }
    }
  }
</style>