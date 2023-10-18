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
  </div>
</template>
<script>
   import widgetService from '@/api/home/widget/widgetService.js';
   import metricsService from '@/api/monitor/metricsService.js';

   export default {
    name: 'tableChart',
    components: {
    },
    props: {
      settingData: {
        type: Object
      }
    },
    data() {
      return {
        form: null,
        activeName: 'link',
        linkTableConfig: {
          selectMode: false,
          columns: [],
          tableHeight: undefined,
          sort: { column: 'leftPortName', order: 'asc' },
          stripe: false,
          showIndex: true,
          pageNum: 1,
          pageSize: 15,
        },
        linkColumns: [
          { name: "leftPortName", label: "本机端口", width: 100 },
          { name: "rightResourceName", label: "对端设备名称", width: 100 },
          { name: "rightIp", label: "对端设备IP", width: 100},
          { name: "rightPortName", label: "对端设备端口", width: 100 },
        ],
        linkPage: [],
        sourceTableConfig: {
          selectMode: false,
          columns: [],
          tableHeight: undefined,
          sort: { column: 'id', order: 'asc' },
          stripe: false,
          showIndex: true,
          pageNum: 1,
          pageSize: 15,
        },
        sourceColumns: [
          { name: "ifIndex", label: "本地端口", width: 100 },
          { name: "chassisIdSubtype", label: "设备标识类型", type: "enum", enum: "lldp_chassis_subtype", width: 130 },
          { name: "chassisId", label: "设备标识", width: 100 },
          { name: "portIdSubtype", label: "端口标识类型", type: "enum", enum: "lldp_port_subtype", width: 130 },
          { name: "portId", label: "端口标识", width: 100 },
          { name: "portDesc", label: "端口描述", width: 100 },
          { name: "sysName", label: "系统名", width: 100 },
          { name: "sysDesc", label: "系统描述", width: 100 },
          { name: "sysCapSupported", label: "系统能力支持", width: 130 },
          { name: "sysCapEnabled", label: "系统能力使能", width: 130 },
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
        this.repaitTable()
        this.$nextTick(() => {
          const tableHeight = document.querySelector('.tabs-frame')? (document.querySelector('.tabs-frame').clientHeight - 40): 0
          this.linkTableConfig.tableHeight = tableHeight
          this.sourceTableConfig.tableHeight = tableHeight
        })
      },
      repaitTable() {
        const data = [
          {
              "linkData": [
                  {
                      "leftIp": "192.168.200.5",
                      "leftPortAdminStatus": 1,
                      "leftPortId": 1,
                      "leftPortIndex": 1,
                      "leftPortName": "1/1",
                      "leftPortStatus": 1,
                      "leftResourceClass": "hmp4",
                      "leftResourceId": 5,
                      "leftResourceLabel": "MAR-CDBAD5",
                      "leftResourceName": "hmp4-192.168.200.5-00:80:63:cd:ba:d5",
                      "linkId": 11,
                      "linkLabel": "test",
                      "linkName": "PhysicalLink-192.168.200.5-192.168.200.4",
                      "rightIp": "192.168.200.4",
                      "rightPortAdminStatus": 1,
                      "rightPortId": 2,
                      "rightPortIndex": 2,
                      "rightPortName": "1/2",
                      "rightPortStatus": 1,
                      "rightResourceClass": "hmp5",
                      "rightResourceId": 3,
                      "rightResourceLabel": "BRS-2",
                      "rightResourceName": "hmp5-192.168.200.5-00:80:63:cd:ba:d5"
                  }
              ],
              "sourceData": [
                  {
                      "portDesc": "Module: 1 Port: 2 - 1 Gbit",
                      "chassisId": "ec:74:ba:d8:1c:21",
                      "ifIndex": 1,
                      "sysDesc": "Hirschmann Railswitch - SW: L2E-09.1.07",
                      "chassisIdSubtype": 4,
                      "_index": "181758477.1.571",
                      "sysCapSupported": " ",
                      "portIdSubtype": 3,
                      "sysName": "RS-D81C21",
                      "portId": "ec:74:ba:d8:1c:2a",
                      "sysCapEnabled": " "
                  },
                  {
                      "portDesc": "Module: 1 Port: 2 - 1 Gbit",
                      "chassisId": "94:ae:e3:45:a3:e0",
                      "ifIndex": 2,
                      "sysDesc": "Hirschmann BOBCAT - SW: HiOS-2A-09.0.03",
                      "chassisIdSubtype": 4,
                      "_index": "156011454.2.573",
                      "sysCapSupported": " ",
                      "portIdSubtype": 3,
                      "sysName": "BRS-2",
                      "portId": "94:ae:e3:45:a3:e6",
                      "sysCapEnabled": " "
                  },
                  {
                      "portDesc": "Module: 1 Port: 1 - 1 Gbit",
                      "chassisId": "94:ae:e3:4c:d4:0c",
                      "ifIndex": 5,
                      "sysDesc": "Hirschmann GREYHOUND - SW: HiOS-2S-07.1.06",
                      "chassisIdSubtype": 4,
                      "_index": "158604763.5.575",
                      "sysCapSupported": " ",
                      "portIdSubtype": 3,
                      "sysName": "GRS-94AEE34CD40C",
                      "portId": "94:ae:e3:4c:d4:11",
                      "sysCapEnabled": " "
                  },
                  {
                      "portDesc": "Module: 6 Port: 3 - 10/100 Mbit TX",
                      "chassisId": "00:80:63:9a:3a:80",
                      "ifIndex": 6,
                      "sysDesc": "Hirschmann MACH4002-48+4G - SW: L3E-08.0.05",
                      "chassisIdSubtype": 4,
                      "_index": "156011861.6.2",
                      "sysCapSupported": "(",
                      "portIdSubtype": 7,
                      "sysName": "MACH4002-9A3A80",
                      "portId": "port-003-00006",
                      "sysCapEnabled": " "
                  },
                  {
                      "portDesc": "GigabitEthernet 1/1",
                      "chassisId": "00:1e:cd:2f:81:f0",
                      "ifIndex": 7,
                      "sysDesc": "R4006 2023-02-02T10:06:32+08:00",
                      "chassisIdSubtype": 4,
                      "_index": "11232.7.3",
                      "sysCapSupported": " ",
                      "portIdSubtype": 7,
                      "sysName": "SWITCH",
                      "portId": "1",
                      "sysCapEnabled": " "
                  },
                  {
                      "portDesc": "GigabitEthernet 1/2",
                      "chassisId": "00:1e:cd:2f:81:f0",
                      "ifIndex": 8,
                      "sysDesc": "R4006 2023-02-02T10:06:32+08:00",
                      "chassisIdSubtype": 4,
                      "_index": "11534.8.4",
                      "sysCapSupported": " ",
                      "portIdSubtype": 7,
                      "sysName": "SWITCH",
                      "portId": "2",
                      "sysCapEnabled": " "
                  }
              ],
              "config": {
                  "resourceId": 5,
                  "hasSetting": true,
                  "name": "lldp",
                  "id": 14,
                  "label": "LLDP信息",
                  "showLabel": "1",
                  "frequency": 300,
                  "resourceClass": "hmp4"
              }
          }
      ]
              this.linkPage = data[0].linkData? data[0].linkData: []
              this.linkTableConfig.total = this.linkPage.length
              this.linkTableConfig.columns = JSON.parse(JSON.stringify(this.linkColumns))
              this.sourcePage = data[0].sourceData? data[0].sourceData: []
              this.sourceTableConfig.total = this.sourcePage.length
              this.sourceTableConfig.columns = JSON.parse(JSON.stringify(this.sourceColumns))
              if(data[0].unit) {
                if(data[0].unit.physical) {
                  for (let [k, v] of Object.entries(data[0].unit.physical)) {
                    const col = this.physicalTableConfig.columns.find(c=> c.name === k)
                    if(col && v != null && v != '') {
                      col.label = col.label + '('+ v +')'
                      col.width += 50
                    }
                  }
                }
                if(data[0].unit.sfp) {
                  for (let [k, v] of Object.entries(data[0].unit.sfp)) {
                    const col = this.sourceTableConfig.columns.find(c=> c.name === k)
                    if(col && v != null && v != '') {
                      col.label = col.label + '('+ v +')'
                      col.width += 50
                    }
                  }
                }
              }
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
              if(Number.isNaN(b[orderColName])) {
                return b[orderColName] - a[orderColName]
              } else {
                return (b[orderColName] + '').localeCompare(a[orderColName] + '')
              }
            } else {
              if(Number.isNaN(a[orderColName])) {
                return a[orderColName] - b[orderColName]
              } else {
                return (a[orderColName] + '').localeCompare(b[orderColName] + '')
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
      .tabs-frame {
        flex: 1;
        overflow: hidden;
      }
    }
  }
</style>