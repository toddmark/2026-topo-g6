<template>
  <div class="table-container">
    <div class="wd-table-wrapper">
      <div class="tabs-frame" ref="tabs-frame">
        <el-tabs v-model="activeName">
          <el-tab-pane name="physical" v-if="physicalPage && physicalPage.length > 0" style="min-width: ">
            <span class="label__customize" slot="label">电口</span>
            <hite-static-table
              ref="physicalTable"
              :value="physicalPageCopy.slice((physicalTableConfig.pageNum - 1) * physicalTableConfig.pageSize, physicalTableConfig.pageNum * physicalTableConfig.pageSize)"
              :config="physicalTableConfig"
              @sortChange="physicalSortChange"
            >
            </hite-static-table>
          </el-tab-pane>
          <el-tab-pane name="sfp" v-if="sfpPage && sfpPage.length > 0">
            <span class="label__customize" slot="label">光口</span>
            <hite-static-table
              ref="sfpTable"
              :value="sfpPageCopy.slice((sfpTableConfig.pageNum - 1) * sfpTableConfig.pageSize, sfpTableConfig.pageNum * sfpTableConfig.pageSize)"
              :config="sfpTableConfig"
              @sortChange="sftSortChange"
            >
            </hite-static-table>
          </el-tab-pane>
          <el-tab-pane name="logic" v-if="logicPage && logicPage.length > 0">
            <span class="label__customize" slot="label">逻辑口</span>
            <hite-static-table
              ref="logicTable"
              :value="logicPageCopy.slice((logicTableConfig.pageNum - 1) * logicTableConfig.pageSize, logicTableConfig.pageNum * logicTableConfig.pageSize)"
              :config="logicTableConfig"
              @sortChange="logicSortChange"
            >
            </hite-static-table>
          </el-tab-pane>
        </el-tabs>
      </div>
      <div class="pagination">
        <el-pagination
          @size-change="physicalHandleSizeChange"
          @current-change="physicalHandleCurrentChange"
          :current-page.sync="physicalTableConfig.pageNum"
          small
          :page-sizes="pageSizes"
          :page-size="physicalTableConfig.pageSize"
          layout="total, sizes, prev, pager, next"
          :total="physicalTableConfig.total"
          popper-class="select_bottom"
          v-if="activeName === 'physical' && physicalPage && physicalPage.length > 0"
        >
        </el-pagination>
        <el-pagination
          @size-change="sfpHandleSizeChange"
          @current-change="sfpHandleCurrentChange"
          :current-page.sync="sfpTableConfig.pageNum"
          small
          :page-sizes="pageSizes"
          :page-size="sfpTableConfig.pageSize"
          layout="total, sizes, prev, pager, next"
          :total="sfpTableConfig.total"
          popper-class="select_bottom"
          v-else-if="activeName === 'sfp' && sfpPage && sfpPage.length > 0"
        >
        </el-pagination>
        <el-pagination
          @size-change="logicHandleSizeChange"
          @current-change="logicHandleCurrentChange"
          :current-page.sync="logicTableConfig.pageNum"
          small
          :page-sizes="pageSizes"
          :page-size="logicTableConfig.pageSize"
          layout="total, sizes, prev, pager, next"
          :total="logicTableConfig.total"
          popper-class="select_bottom"
          v-else-if="activeName === 'logic' && logicPage && logicPage.length > 0"
        >
        </el-pagination>
      </div>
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
        pageSizes: pageSizes,
        activeName: 'physical',
        physicalTableConfig: {
          selectMode: false,
          columns: [],
          tableHeight: undefined,
          sort: { column: 'ifIndex', order: 'asc' },
          showIndex: true,
          pageNum: 1,
          pageSize: 10,
        },
        physicalColumns: [
          { name: "ifIndex", label: "端口索引", width: 100, sortable:"auto" },
          { name: "ifDescr", label: "端口名称", width: 100, sortable:"auto" },
          { name: "vlan", label: "Vlans", width: 100, sortable:"auto" },
          { name: "ifAdminStatus", label: "管理状态", type: "enum", enum: "port_admin_status", width: 100, sortable:"auto" },
          { name: "ifOperStatus", label: "运行状态", type: "enum", enum: "port_status", width: 100, sortable:"auto" },
          { name: "ifPromiscuousMode", label: "混杂模式", type: "enum", enum: "port_promiscuous_mode", width: 100, sortable:"auto" },
          { name: "ifLinkUpDownTrapEnable", label: "接收Trap开启", type: "enum", enum: "port_trap_enable", width: 130, sortable:"auto" },
          { name: "ifSpeed", label: "带宽", width: 80, sortable:"auto" },
          { name: "bwUsage", label: "负载", width: 100, sortable:"auto" },
          { name: "flowRate", label: "流量速率", width: 100, sortable:"auto" },
          { name: "per", label: "丢包率", width: 100, sortable:"auto" },
          { name: "ber", label: "误码率", width: 100, sortable:"auto" },
        ],
        physicalPage: [],
        physicalPageCopy: [],
        sfpTableConfig: {
          selectMode: false,
          columns: [],
          tableHeight: undefined,
          sort: { column: 'id', order: 'asc' },
          showIndex: true,
          pageNum: 1,
          pageSize: 10,
        },
        sfpColumns: [
          { name: "id", label: "标识", width: 80, sortable:"auto" },
          { name: "mediaType", label: "介质类型", type: "enum", enum: "sfp_media_type", width: 100, sortable:"auto" },
          { name: "connector", label: "连接器类型", type: "enum", enum: "sfp_connector_type", width: 110, sortable:"auto" },
          { name: "vendorOUI", label: "供应商标识", width: 110, sortable:"auto" },
          { name: "vendorName", label: "供应商名称", width: 110, sortable:"auto" },
          { name: "pn", label: "原厂部件号", width: 110, sortable:"auto" },
          { name: "partRev", label: "原厂修订号", width: 110, sortable:"auto" },
          { name: "sn", label: "序列号", width: 100, sortable:"auto" },
          { name: "dateCode", label: "日期代码", width: 100, sortable:"auto" },
          { name: "infoVersion", label: "版本", width: 80, sortable:"auto" },
          { name: "infoPartNumber", label: "部件号", width: 100, sortable:"auto" },
          { name: "infoPartId", label: "部件标识", width: 100, sortable:"auto" },
        ],
        sfpPage: [],
        sfpPageCopy: [],
        logicTableConfig: {
          selectMode: false,
          columns: [],
          tableHeight: undefined,
          sort: { column: 'ifIndex', order: 'asc' },
          showIndex: true,
          pageNum: 1,
          pageSize: 10,
        },
        logicColumns: [
          { name: "ifIndex", label: "索引", width: 80, sortable:"auto" },
          { name: "ifDescr", label: "端口名称", width: 120, sortable:"auto" },
          { name: "ifAdminStatus", label: "管理状态", type: "enum", enum: "port_admin_status", width: 100, sortable:"auto" },
          { name: "ifOperStatus", label: "运行状态", type: "enum", enum: "port_status", width: 100, sortable:"auto" },
        ],
        logicPage: [],
        logicPageCopy: [],
        physicalOrderColName: null,
        physicalOrderRank: null,
        sfpOrderColName: null,
        sfpOrderRank: null,
        logicOrderColName: null,
        logicOrderRank: null,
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
            if(this.$refs['tabs-frame']) {
              const tableHeight = this.$refs['tabs-frame'].clientHeight - 40
              this.physicalTableConfig.tableHeight = tableHeight
              this.sfpTableConfig.tableHeight = tableHeight
              this.logicTableConfig.tableHeight = tableHeight
            }
          })
        })
      },
      repaintTable() {
        return widgetService.queryWidgetByName.call(this, 'port_table', {
          resourceClass: this.settingData.resourceClass,
          resourceId: this.settingData.resourceId,
          config: this.settingData,
        }).then(res => {
          if(res.status == 200) {
            if(res.data && res.data[0] != null) {
              this.physicalPage = res.data[0].physical? res.data[0].physical: []
              this.physicalPageCopy = JSON.parse(JSON.stringify(this.physicalPage))
              this.physicalOrderColName != null && this.orderPage(this.physicalPageCopy, this.physicalOrderColName, this.physicalOrderRank)
              this.physicalTableConfig.total = this.physicalPage.length
              this.physicalTableConfig.columns = JSON.parse(JSON.stringify(this.physicalColumns))
              this.sfpPage = res.data[0].sfp? res.data[0].sfp: []
              this.sfpPageCopy = JSON.parse(JSON.stringify(this.sfpPage))
              this.sfpOrderColName != null && this.orderPage(this.sfpPageCopy, this.sfpOrderColName, this.sfpOrderRank)
              this.sfpTableConfig.total = this.sfpPage.length
              this.sfpTableConfig.columns = JSON.parse(JSON.stringify(this.sfpColumns))
              this.logicPage = res.data[0].logic? res.data[0].logic: []
              this.logicPageCopy = JSON.parse(JSON.stringify(this.logicPage))
              this.logicOrderColName != null && this.orderPage(this.logicPageCopy, this.logicOrderColName, this.logicOrderRank)
              this.logicTableConfig.total = this.logicPage.length
              this.logicTableConfig.columns = JSON.parse(JSON.stringify(this.logicColumns))
              if(res.data[0].unit) {
                if(res.data[0].unit.physical) {
                  for (let [k, v] of Object.entries(res.data[0].unit.physical)) {
                    const col = this.physicalTableConfig.columns.find(c=> c.name === k)
                    if(col && v != null && v != '') {
                      col.label = col.label + '('+ v +')'
                      col.width += 50
                    }
                  }
                }
                if(res.data[0].unit.sfp) {
                  for (let [k, v] of Object.entries(res.data[0].unit.sfp)) {
                    const col = this.sfpTableConfig.columns.find(c=> c.name === k)
                    if(col && v != null && v != '') {
                      col.label = col.label + '('+ v +')'
                      col.width += 50
                    }
                  }
                }
                if(res.data[0].unit.logic) {
                  for (let [k, v] of Object.entries(res.data[0].unit.logic)) {
                    const col = this.logicTableConfig.columns.find(c=> c.name === k)
                    if(col && v != null && v != '') {
                      col.label = col.label + '('+ v +')'
                      col.width += 50
                    }
                  }
                }
              }

              this.activeName = this.physicalTableConfig.total > 0? 'physical': this.sfpTableConfig.total > 0? 'sfp': this.logicTableConfig.total > 0? 'logic': ''
            } else {
              this.physicalPage = []
              this.physicalPageCopy = []
              this.physicalTableConfig.total = 0
              this.sfpPage = []
              this.sfpPageCopy = []
              this.sfpTableConfig.total = 0
              this.logicPage = []
              this.logicPageCopy = []
              this.logicTableConfig.total = 0
              this.activeName = ''
            }
          } else {
            this.$refs.errNotice.open(res.message)
          }
        })
      },
      physicalSortChange(sort) {
        if(!sort) {
          return
        }
        this.physicalOrderColName = sort.column
        this.physicalOrderRank = sort.order
        this.orderPage(this.physicalPageCopy, this.physicalOrderColName, this.physicalOrderRank)
      },
      sftSortChange(sort) {
        if(!sort) {
          return
        }
        this.sfpOrderColName = sort.column
        this.sfpOrderRank = sort.order
        this.orderPage(this.sfpPageCopy, this.sfpOrderColName, this.sfpOrderRank)
      },
      logicSortChange(sort) {
        if(!sort) {
          return
        }
        this.logicOrderColName = sort.column
        this.logicOrderRank = sort.order
        this.orderPage(this.logicPageCopy, this.logicOrderColName, this.logicOrderRank)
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
      physicalHandleSizeChange(val) {
        this.physicalTableConfig.pageSize = val;
        this.physicalTableConfig.pageNum = 1;
      },
      physicalHandleCurrentChange(val) {
        this.physicalTableConfig.pageNum = val
      },
      sfpHandleSizeChange(val) {
        this.sfpTableConfig.pageSize = val;
        this.sfpTableConfig.pageNum = 1;
      },
      sfpHandleCurrentChange(val) {
        this.sfpTableConfig.pageNum = val
      },
      logicHandleSizeChange(val) {
        this.logicTableConfig.pageSize = val;
        this.logicTableConfig.pageNum = 1;
      },
      logicHandleCurrentChange(val) {
        this.logicTableConfig.pageNum = val
      },
      refreshSize() {
        this.$nextTick(() => {
          if(this.$refs['tabs-frame']) {
            const tableHeight = this.$refs['tabs-frame'].clientHeight - 40
            this.physicalTableConfig.tableHeight = tableHeight
            this.sfpTableConfig.tableHeight = tableHeight
            this.logicTableConfig.tableHeight = tableHeight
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
      .tabs-frame {
        flex: 1;
        overflow: hidden;
        ::v-deep {
          .el-tabs__item {
            padding: 0;
            .label__customize {
              display: inline-block;
              padding: 0 14px;
            }
          }
        }
      }
    }
  }
</style>
