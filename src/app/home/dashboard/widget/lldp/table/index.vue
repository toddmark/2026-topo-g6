<template>
  <div class="table-container">
    <div class="wd-table-wrapper">
      <div class="wd-table-content" ref="wd-table-content">
        <hite-static-table
          ref="linkTable"
          :value="linkPage"
          :config="linkTableConfig"
          @sortChange="linkSortChange"
        >
        </hite-static-table>
      </div>
      <!-- <div class="pagination" v-show="linkTableConfig.total > 0">
        <el-pagination
          @size-change="linkHandleSizeChange"
          @current-change="linkHandleCurrentChange"
          :current-page.sync="linkTableConfig.pageNum"
          small
          :page-sizes="pageSizes"
          :page-size="linkTableConfig.pageSize"
          layout="total, sizes, prev, pager, next"
          :total="linkTableConfig.total"
          popper-class="select_bottom"
        >
        </el-pagination>
      </div> -->
    </div>
    <hite-beeper v-if="isBeeper && this.settingData.frequency != -1" type="timer" :timeout="settingData.frequency" @beep="repaintTable"></hite-beeper>
    <err-notice ref="errNotice"></err-notice>
  </div>
</template>
<script>
   import widgetService from '@/api/home/widget/widgetService.js';
   import errNotice from "@/app/home/components/err-notice/index.vue"
   import { pageSizes } from '@/app/home/common/index.js'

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
        activeName: 'link',
        linkTableConfig: {
          selectMode: false,
          columns: [],
          tableHeight: undefined,
          sort: { column: 'leftPortName', order: 'asc' },
          showIndex: true,
          pageNum: 1,
          pageSize: 10,
        },
        linkColumns: [
          { name: "leftPortName", label: "本端连接端口", width: 100, sortable:"auto" },
          { name: "rightResourceName", label: "远端设备名称", width: 100, sortable:"auto" },
          { name: "rightIp", label: "远端管理IP", width: 100, sortable:"auto" },
          { name: "rightResourceMac", label: "远端MAC地址", width: 110, sortable:"auto" },
          { name: "rightPortName", label: "远端连接端口", width: 100, sortable:"auto" },
        ],
        linkPage: [],
        linkOrderColName: null,
        linkOrderRank: null,
        pageSizes: pageSizes,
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
              this.linkTableConfig.tableHeight = tableHeight
            }
          })
        })
      },
      repaintTable() {
        return widgetService.queryWidgetByName.call(this, 'lldp', {
          resourceClass: this.settingData.resourceClass,
          resourceId: this.settingData.resourceId,
          config: this.settingData,
        }).then(res => {
          if(res.status == 200) {
            if(res.data && res.data[0] != null) {
              this.linkPage = res.data[0].linkData? res.data[0].linkData: []
              this.linkTableConfig.total = this.linkPage.length
              this.linkTableConfig.columns = JSON.parse(JSON.stringify(this.linkColumns))
              this.linkOrderColName != null && this.orderPage(this.linkPage, this.linkOrderColName, this.linkOrderRank)
            } else {
              this.linkPage = []
              this.linkTableConfig.total = 0
            }
          } else {
            this.$refs.errNotice.open(res.message)
          }
        })
      },
      linkSortChange(sort) {
        if(!sort) {
          return
        }
        this.linkOrderColName = sort.column
        this.linkOrderRank = sort.order
        this.orderPage(this.linkPage, this.linkOrderColName, this.linkOrderRank)
      },
      orderPage(page, orderColName, orderRank) {
        if(page.length > 0) {
          page.sort((a, b) => {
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
      linkHandleSizeChange(val) {
        this.linkTableConfig.pageSize = val;
        this.linkTableConfig.pageNum = 1;
      },
      linkHandleCurrentChange(val) {
        this.linkTableConfig.pageNum = val
      },
      refreshSize() {
        this.$nextTick(() => {
          if(this.$refs['wd-table-content']) {
            const tableHeight = this.$refs['wd-table-content'].clientHeight
            this.linkTableConfig.tableHeight = tableHeight
          }
        })
      },
    },
  }
</script>
<style lang="scss" scoped>
  .table-container {
    width: 100%;
    min-width: 480px;
    height: 100%;
    padding-left: 8px;
    padding-right: 8px;
    padding-top: 2px;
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
