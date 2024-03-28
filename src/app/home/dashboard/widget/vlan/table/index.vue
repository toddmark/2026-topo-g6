<template>
  <div class="table-container">
    <!-- <resource-picker v-model="settingData.resourceId" :meta="'Resource'" :readonly="true"></resource-picker> -->
    <div class="wd-table-wrapper">
      <div class="wd-table-content" ref="wd-table-content">
        <hite-static-table
          ref="table"
          :value="pageCopy"
          :config="tableConfig"
          @sortChange="sortChange"
        >
          <template v-slot:row="data">
            {{ data.row.untaggedPorts != null && data.row.untaggedPorts != ''? '是': '否' }}
          </template>
        </hite-static-table>
      </div>
    </div>
    <hite-beeper v-if="isBeeper && this.settingData.frequency != -1" type="timer" :timeout="settingData.frequency" @beep="repaintTable"></hite-beeper>
    <err-notice ref="errNotice"></err-notice>
  </div>
</template>
<script>
   import widgetService from '@/api/home/widget/widgetService.js';
   import errNotice from "@/app/home/components/err-notice/index.vue"

   export default {
    name: 'tableChart',
    components: {
      errNotice
    },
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
            { name: "vlanId", label: "VlanID", width: 70, sortable:"auto" },
            { name: "vlanLabel", label: "Vlan名称", width: 100, sortable:"auto" },
            { name: "status", label: "当前状态", width: 80, type: "enum", enum: "vlan_current_status", sortable:"auto" },
            { name: "egressPorts", label: "当前端口名称", width: 100, sortable: false },
            { name: "untaggedPorts", label: "UnTagged端口", type: 'template', sortable: false, width: 100 },
          ],
          tableHeight: undefined,
          sort: { column: 'value', order: 'desc' },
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
        this.repaintTable().then(() => {
          this.isBeeper = true
          this.$nextTick(() => {
            if(this.$refs['wd-table-content']) {
              const tableHeight = this.$refs['wd-table-content'].clientHeight
              this.tableConfig.tableHeight = tableHeight
            }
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
      repaintTable() {
        return widgetService.queryWidgetByName.call(this, 'vlan', {
          resourceId: this.settingData.resourceId,
          config: this.settingData,
        }).then(res => {
          if(res.status == 200) {
            this.page = !res.data[0]? []: res.data[0].objectList
            this.pageDataGroup(this.orderColName, this.orderRank)
          } else {
            this.$refs.errNotice.open(res.message)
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
            if(Number.isNaN(Number(b.vlanIdPage[0][orderColName]))) {
              return (b.vlanIdPage[0][orderColName] + '').localeCompare(a.vlanIdPage[0][orderColName] + '')
            } else {
              return b.vlanIdPage[0][orderColName] - a.vlanIdPage[0][orderColName]
            }
          } else {
            if(Number.isNaN(Number(a.vlanIdPage[0][orderColName]))) {
              return (a.vlanIdPage[0][orderColName] + '').localeCompare(b.vlanIdPage[0][orderColName] + '')
            } else {
              return a.vlanIdPage[0][orderColName] - b.vlanIdPage[0][orderColName]
            }
          }
        })
        if(this.pageObjArr && this.pageObjArr.length > 0) {
          this.pageObjArr.forEach(outer => {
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
          if (columnIndex === 0 || columnIndex === 1 || columnIndex === 2) {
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
      },
      refreshSize() {
        this.$nextTick(() => {
          if(this.$refs['wd-table-content']) {
            const tableHeight = this.$refs['wd-table-content'].clientHeight
            this.tableConfig.tableHeight = tableHeight
          }
        })
      },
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
    padding-bottom: 3px;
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
