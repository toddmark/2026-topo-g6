<template>
  <div class="table-container">
    <div class="wd-table-wrapper">
      <div class="tabs-frame">
        <el-tabs v-model="activeName">
          <el-tab-pane label="链路数据" name="link">
            <hite-static-table
              ref="linkTable"
              :value="linkPage.slice((linkTableConfig.pageNum - 1) * linkTableConfig.pageSize, linkTableConfig.pageNum * linkTableConfig.pageSize)"
              :config="linkTableConfig"
              @sortChange="linkSortChange"
            >
            </hite-static-table>
          </el-tab-pane>
          <el-tab-pane label="原始数据" name="source">
            <hite-static-table
              ref="sourceTable"
              :value="sourcePage.slice((sourceTableConfig.pageNum - 1) * sourceTableConfig.pageSize, sourceTableConfig.pageNum * sourceTableConfig.pageSize)"
              :config="sourceTableConfig"
              @sortChange="sourceSortChange"
            >
            </hite-static-table>
          </el-tab-pane>
        </el-tabs>
      </div>
      <div class="pagination">
        <el-pagination
          @size-change="linkHandleSizeChange"
          @current-change="linkHandleCurrentChange"
          :current-page.sync="linkTableConfig.pageNum"
          :page-sizes="[15, 30, 50, 100]"
          :page-size="linkTableConfig.pageSize"
          layout="total, sizes, prev, pager, next, jumper"
          :total="linkTableConfig.total"
          popper-class="select_bottom"
          v-if="activeName === 'link'"
        >
        </el-pagination>
        <el-pagination
          @size-change="sourceHandleSizeChange"
          @current-change="sourceHandleCurrentChange"
          :current-page.sync="sourceTableConfig.pageNum"
          :page-sizes="[15, 30, 50, 100]"
          :page-size="sourceTableConfig.pageSize"
          layout="total, sizes, prev, pager, next, jumper"
          :total="sourceTableConfig.total"
          popper-class="select_bottom"
          v-else-if="activeName === 'source'"
        >
        </el-pagination>
      </div>
    </div>
    <hite-beeper v-if="isBeeper && this.settingData.frequency != -1" type="timer" :timeout="settingData.frequency" @beep="repaitTable"></hite-beeper>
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
        activeName: 'link',
        linkTableConfig: {
          selectMode: false,
          columns: [],
          tableHeight: undefined,
          sort: { column: 'leftPortName', order: 'asc' },
          showIndex: true,
          pageNum: 1,
          pageSize: 15,
        },
        linkColumns: [
          { name: "leftPortName", label: "本机端口", width: 100, sortable:"auto" },
          { name: "rightResourceName", label: "对端设备名称", width: 100, sortable:"auto" },
          { name: "rightIp", label: "对端设备IP", width: 100, sortable:"auto" },
          { name: "rightPortName", label: "对端设备端口", width: 100, sortable:"auto" },
        ],
        linkPage: [],
        sourceTableConfig: {
          selectMode: false,
          columns: [],
          tableHeight: undefined,
          sort: { column: 'id', order: 'asc' },
          showIndex: true,
          pageNum: 1,
          pageSize: 15,
        },
        sourceColumns: [
          { name: "ifIndex", label: "本地端口", width: 100, sortable:"auto" },
          { name: "chassisIdSubtype", label: "设备标识类型", type: "enum", enum: "lldp_chassis_subtype", width: 130, sortable:"auto" },
          { name: "chassisId", label: "设备标识", width: 100, sortable:"auto" },
          { name: "portIdSubtype", label: "端口标识类型", type: "enum", enum: "lldp_port_subtype", width: 130, sortable:"auto" },
          { name: "portId", label: "端口标识", width: 100, sortable:"auto" },
          { name: "portDesc", label: "端口描述", width: 100, sortable:"auto" },
          { name: "sysName", label: "系统名", width: 100, sortable:"auto" },
          { name: "sysDesc", label: "系统描述", width: 100, sortable:"auto" },
          { name: "sysCapSupported", label: "系统能力支持", width: 130, sortable:"auto" },
          { name: "sysCapEnabled", label: "系统能力使能", width: 130, sortable:"auto" },
        ],
        sourcePage: [],
        linkOrderColName: null,
        linkOrderRank: null,
        sourceOrderColName: null,
        sourceOrderRank: null,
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
            const tableHeight = document.querySelector('.tabs-frame')? (document.querySelector('.tabs-frame').clientHeight - 40): 0
            this.linkTableConfig.tableHeight = tableHeight
            this.sourceTableConfig.tableHeight = tableHeight
          })
        })
      },
      repaitTable() {
        return widgetService.queryWidgetByName('lldp', {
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
              this.sourcePage = res.data[0].sourceData? res.data[0].sourceData: []
              this.sourceTableConfig.total = this.sourcePage.length
              this.sourceTableConfig.columns = JSON.parse(JSON.stringify(this.sourceColumns))
              this.sourceOrderColName != null && this.orderPage(this.sourcePage, this.sourceOrderColName, this.sourceOrderRank)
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
                    const col = this.sourceTableConfig.columns.find(c=> c.name === k)
                    if(col && v != null && v != '') {
                      col.label = col.label + '('+ v +')'
                      col.width += 50
                    }
                  }
                }
              }
              
            } else {
              this.linkPage = []
              this.linkTableConfig.total = 0
              this.sourcePage = []
              this.sourceTableConfig.total = 0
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
      sourceSortChange(sort) {
        if(!sort) {
          return
        }
        this.sourceOrderColName = sort.column
        this.sourceOrderRank = sort.order
        this.orderPage(this.sourcePage, this.sourceOrderColName, this.sourceOrderRank)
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
      sourceHandleSizeChange(val) {
        this.sourceTableConfig.pageSize = val;
        this.sourceTableConfig.pageNum = 1;
      },
      sourceHandleCurrentChange(val) {
        this.sourceTableConfig.pageNum = val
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
      }
    }
  }
</style>