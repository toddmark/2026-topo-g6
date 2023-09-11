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
  </div>
</template>
<script>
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
            { name: "status", label: "当前状态", width: 80, sortable: 'custom' },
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
        this.repaitTable()
        this.$nextTick(() => {
          const tableHeight = document.querySelector('.wd-table-content').clientHeight
          console.log('tableHeight:', tableHeight);
          this.tableConfig.tableHeight = tableHeight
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
        this.page = [{
          id: 1,
          vlanId: 100,
          vlanLabel: 'Vlan1',
          untaggedPorts: 0,
          status: '正常',
          createTime: 1693976870848,
          egressPorts: 'Gi0/0/1'          
        }, {
          id: 2,
          vlanId: 100,
          vlanLabel: 'Vlan1',
          untaggedPorts: 1,
          status: '正常',
          createTime: 1693976870848,
          egressPorts: 'Gi0/0/2'          
        }, {
          id: 3,
          vlanId: 100,
          vlanLabel: 'Vlan1',
          untaggedPorts: 0,
          status: '正常',
          createTime: 1693976870848,
          egressPorts: 'Gi0/0/3'          
        }, {
          id: 4,
          vlanId: 100,
          vlanLabel: 'Vlan1',
          untaggedPorts: 1,
          status: '正常',
          createTime: 1693976870848,
          egressPorts: 'Gi0/0/4'          
        }, {
          id: 5,
          vlanId: 100,
          vlanLabel: 'Vlan1',
          untaggedPorts: 0,
          status: '正常',
          createTime: 1693976870848,
          egressPorts: 'Gi0/0/5'          
        }, {
          id: 6,
          vlanId: 200,
          vlanLabel: 'Vlan2',
          untaggedPorts: 1,
          status: '正常',
          createTime: 1693976870830,
          egressPorts: 'Gi0/0/6'          
        }, {
          id: 7,
          vlanId: 200,
          vlanLabel: 'Vlan2',
          untaggedPorts: 0,
          status: '正常',
          createTime: 1693976870830,
          egressPorts: 'Gi0/0/7'          
        }, {
          id: 8,
          vlanId: 200,
          vlanLabel: 'Vlan2',
          untaggedPorts: 0,
          status: '正常',
          createTime: 1693976870830,
          egressPorts: 'Gi0/0/8'          
        }, {
          id: 9,
          vlanId: 200,
          vlanLabel: 'Vlan2',
          untaggedPorts: 1,
          status: '正常',
          createTime: 1693976870830,
          egressPorts: 'Gi0/0/9'          
        }, {
          id: 10,
          vlanId: 200,
          vlanLabel: 'Vlan2',
          untaggedPorts: 1,
          status: '正常',
          createTime: 1693976870830,
          egressPorts: 'Gi0/0/10'          
        }, {
          id: 11,
          vlanId: 200,
          vlanLabel: 'Vlan2',
          untaggedPorts: 0,
          status: '正常',
          createTime: 1693976870830,
          egressPorts: 'Gi0/0/11'          
        }, {
          id: 12,
          vlanId: 300,
          vlanLabel: 'Vlan3',
          untaggedPorts: 1,
          status: '正常',
          createTime: 1693976870810,
          egressPorts: 'Gi0/0/12'          
        }, {
          id: 13,
          vlanId: 300,
          vlanLabel: 'Vlan3',
          untaggedPorts: 0,
          status: '正常',
          createTime: 1693976870810,
          egressPorts: 'Gi0/0/13'          
        }, {
          id: 14,
          vlanId: 400,
          vlanLabel: 'Vlan4',
          untaggedPorts: 1,
          status: '正常',
          createTime: 1693976870700,
          egressPorts: 'Gi0/0/14'          
        }, {
          id: 15,
          vlanId: 500,
          vlanLabel: 'Vlan5',
          untaggedPorts: 1,
          status: '正常',
          createTime: 1693976870600,
          egressPorts: 'Gi0/0/15'          
        }, {
          id: 16,
          vlanId: 500,
          vlanLabel: 'Vlan5',
          untaggedPorts: 0,
          status: '正常',
          createTime: 1693976870600,
          egressPorts: 'Gi0/0/16'          
        }, {
          id: 17,
          vlanId: 600,
          vlanLabel: 'Vlan6',
          untaggedPorts: 1,
          status: '正常',
          createTime: 1693976870600,
          egressPorts: 'Gi0/0/15'          
        }, {
          id: 18,
          vlanId: 600,
          vlanLabel: 'Vlan6',
          untaggedPorts: 0,
          status: '正常',
          createTime: 1693976870600,
          egressPorts: 'Gi0/0/16'          
        }, {
          id: 19,
          vlanId: 700,
          vlanLabel: 'Vlan7',
          untaggedPorts: 1,
          status: '正常',
          createTime: 1693976870600,
          egressPorts: 'Gi0/0/15'          
        }, {
          id: 20,
          vlanId: 700,
          vlanLabel: 'Vlan7',
          untaggedPorts: 0,
          status: '正常',
          createTime: 1693976870600,
          egressPorts: 'Gi0/0/16'          
        }, {
          id: 21,
          vlanId: 800,
          vlanLabel: 'Vlan8',
          untaggedPorts: 1,
          status: '正常',
          createTime: 1693976870600,
          egressPorts: 'Gi0/0/15'          
        }, {
          id: 22,
          vlanId: 800,
          vlanLabel: 'Vlan8',
          untaggedPorts: 0,
          status: '正常',
          createTime: 1693976870600,
          egressPorts: 'Gi0/0/16'          
        }, {
          id: 23,
          vlanId: 900,
          vlanLabel: 'Vlan9',
          untaggedPorts: 1,
          status: '正常',
          createTime: 1693976870600,
          egressPorts: 'Gi0/0/15'          
        }, {
          id: 24,
          vlanId: 900,
          vlanLabel: 'Vlan9',
          untaggedPorts: 0,
          status: '正常',
          createTime: 1693976870600,
          egressPorts: 'Gi0/0/16'          
        }, {
          id: 25,
          vlanId: 1000,
          vlanLabel: 'Vlan10',
          untaggedPorts: 1,
          status: '正常',
          createTime: 1693976870600,
          egressPorts: 'Gi0/0/15'          
        }, {
          id: 26,
          vlanId: 1000,
          vlanLabel: 'Vlan10',
          untaggedPorts: 0,
          status: '正常',
          createTime: 1693976870600,
          egressPorts: 'Gi0/0/16'          
        }, {
          id: 27,
          vlanId: 1100,
          vlanLabel: 'Vlan11',
          untaggedPorts: 1,
          status: '正常',
          createTime: 1693976870600,
          egressPorts: 'Gi0/0/15'          
        }, {
          id: 28,
          vlanId: 1100,
          vlanLabel: 'Vlan11',
          untaggedPorts: 0,
          status: '正常',
          createTime: 1693976870600,
          egressPorts: 'Gi0/0/16'          
        }]
        this.pageDataGroup(this.orderColName, this.orderRank)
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
    width: 900px;
    height: 356px;
    padding-left: 8px;
    padding-right: 8px;
    padding-top: 8px;
    margin: 0 auto;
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
          &::before, &::after {
            height: 0;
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