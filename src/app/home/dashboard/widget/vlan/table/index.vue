<template>
  <div class="table-container">
    <!-- <resource-select v-model="settingData.resourceId" :meta="'Resource'" :readonly="true"></resource-select> -->
    <div class="wd-table-wrapper">
      <div class="wd-table-content">
        <hite-static-table
          ref="table"
          :value="pageCopy"
          :config="tableConfig"
          @sortChange="sortChange"
        >
          <template v-slot:row="data">
            <hite-checkbox v-if="data.column.name =='untaggedPorts'" :value="data.row.untaggedPorts === 1? true: false" disabled></hite-checkbox>
          </template>
        </hite-static-table>
      </div>
      <div class="pagination">
        <el-pagination
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :current-page.sync="tableConfig.pageNum"
          :page-sizes="[10, 20, 50, 100]"
          :page-size="tableConfig.pageSize"
          layout="total, sizes, prev, pager, next, jumper"
          :total="tableConfig.total"
          popper-class="select_bottom"
        >
        </el-pagination>
      </div>
    </div>
    <hite-beeper v-if="isBeeper" v-show="false" type="timer" :timeout="settingData.frequency"
      @beep="repaitTable"></hite-beeper>
  </div>
</template>
<script>
   import widgetService from '@/api/home/widget/widgetService.js';

   export default {
    name: 'tableChart',
    props: {
      settingData: {
        type: Object
      }
    },
    data() {
      return {
        form: null,
        isBeeper: false,
        tableConfig: {
          selectMode: false,
          columns:[
            { name: "vlanId", label: "VlanID", width: 70, sortable: 'custom' },
            { name: "vlanLabel", label: "Vlan名称", width: 100, sortable: 'custom' },
            { name: "status", label: "当前状态", width: 80, type: "enum", enum: "vlan_current_status", sortable: 'custom' },
            { name: "createTime", label: "创建时间", type: 'Date', width: 100, sortable: 'custom' },
            { name: "egressPorts", label: "当前端口名称", width: 100, sortable: false },
            { name: "untaggedPorts", label: "UnTagged端口", type: 'template', sortable: false, width: 100 },
          ],
          tableHeight: undefined,
          sort: { column: 'value', order: 'desc' },
          stripe: false,
          pageNum: 1,
          pageSize: 10,
        },
        page: [],
        pageCopy: [],
        pageObjArr: [],
        orderColName: null,
        orderRank: null
      }
    },
    mounted() {
      this.init()
    },
    methods: {
      init() {
        this.repaitTable().then(() => {
          this.isBeeper = true
          this.$nextTick(() => {
            const tableHeight = document.querySelector('.wd-table-content').clientHeight
            this.tableConfig.tableHeight = tableHeight
          })
        })
      },
      sortChange(sort) {
        if(!sort) {
          return
        }
        this.orderColName = sort.column
        this.orderRank = sort.order
        this.pageDataGroup(this.orderColName, this.orderRank)
      },
      repaitTable() {
        return widgetService.queryWidgetByName('vlan', {
          resourceId: this.settingData.resourceId,
          config: this.settingData,
        }).then(res => {
          if(res.status == 200) {
            this.page = !res.data[0]? []: res.data[0].objectList
            this.pageDataGroup(this.orderColName, this.orderRank)
          } else {
            this.$message.error(res.message);
          }
        })
      },
      pageDataGroup(orderColName, orderRank) {
        this.pageObjArr = []
        this.pageCopy = []
        const vlanIdCount = {}
        this.page.forEach((p, index) => {
          const pageObj = this.pageObjArr.find(po => po.vlanId === p.vlanId)
          if(pageObj) {
            pageObj.vlanIdPage.push(p)
          } else {
            this.pageObjArr.push({
              vlanId: p.vlanId,
              vlanIdPage: [p]
            })
          }
        })
        orderColName && this.pageObjArr.length > 0 && this.pageObjArr.sort((a, b) => {
          if(orderRank === 'desc') {
            if(Number.isNaN(b.vlanIdPage[0][orderColName])) {
              return b.vlanIdPage[0][orderColName] - a.vlanIdPage[0][orderColName]
            } else {
              return (b.vlanIdPage[0][orderColName] + '').localeCompare(a.vlanIdPage[0][orderColName] + '')
            }
          } else {
            if(Number.isNaN(a.vlanIdPage[0][orderColName])) {
              return a.vlanIdPage[0][orderColName] - b.vlanIdPage[0][orderColName]
            } else {
              return (a.vlanIdPage[0][orderColName] + '').localeCompare(b.vlanIdPage[0][orderColName] + '')
            }
          }
        })
        this.tableConfig.total = this.pageObjArr.length
        const slicePage = this.pageObjArr.slice((this.tableConfig.pageNum - 1) * this.tableConfig.pageSize, this.tableConfig.pageNum * this.tableConfig.pageSize)
        if(slicePage && slicePage.length > 0) {
          slicePage.forEach(outer => {
            outer.vlanIdPage && outer.vlanIdPage.length > 0 && outer.vlanIdPage.forEach((inner) => {
              this.pageCopy.push(inner)
            })
          })
        }
        this.pageCopy.forEach((p, index) => {
          if(!vlanIdCount.hasOwnProperty(p.vlanId)) {
            vlanIdCount[p.vlanId] = { count: 1, index}
          } else {
            vlanIdCount[p.vlanId].count++
          }
        })
        const tableRowSpan = []
        this.pageCopy.forEach((p, index) => {
          if(vlanIdCount[p.vlanId].index === index) {
            tableRowSpan.push({
              rowIndex: index,
              rowspan: vlanIdCount[p.vlanId].count,
              colspan: 1
            })
          } else {
            tableRowSpan.push({
              rowIndex: index,
              rowspan: 0,
              colspan: 0
            })
          }
        })
        this.tableConfig.spanMethod = ({ rowIndex, columnIndex }) => {
          if (columnIndex === 0 || columnIndex === 1 || columnIndex === 2 || columnIndex === 3) {
            return {
              rowspan: tableRowSpan[rowIndex].rowspan,
              colspan: tableRowSpan[rowIndex].colspan
            }
          }
        }
      },
      handleSizeChange(val) {
        this.tableConfig.pageSize = val;
        this.tableConfig.pageNum = 1;
        this.pageDataGroup(this.orderColName, this.orderRank)
      },
      handleCurrentChange(val) {
        this.tableConfig.pageNum = val
        this.pageDataGroup(this.orderColName, this.orderRank)
      }
    },
  }
</script>
<style lang="scss" scoped>
  .table-container {
    width: 100%;
    height: 100%;
    padding-left: 8px;
    padding-right: 8px;
    padding-top: 8px;
    background: var(--dashboard-chart-bg);
    display: flex;
    flex-direction: column;
    .wd-table-wrapper {
      height: 100%;
      border: 1px solid transparent;
      display: flex;
      flex-direction: column;
      position: relative;
      .wd-table-content {
        flex: 1;
        overflow: auto;
        border: 1px solid var(--static-table-wrapper-border-color);
        ::v-deep .static-table-container .static-table-wrapper{
          border: 0 none;
          &::before {
            height: 0;
          }
          &::after {
            width: 0;
          }
        }
      }
      .pagination {
        height: 41px;
        padding-top: 1px;
        padding: 0px 24px;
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
          background: var(--static-table-wrapper-border-color);
        }
      }
    }
  }
</style>