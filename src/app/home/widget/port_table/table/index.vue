<template>
  <div class="table-container">
    <div class="wd-table-wrapper">
      <div class="tabs-frame">
        <el-tabs v-model="activeName">
          <el-tab-pane label="电口" name="physical" v-if="physicalPage && physicalPage.length > 0">
            <hite-static-table
              ref="physicalTable"
              :value="physicalPageCopy.slice((physicalTableConfig.pageNum - 1) * physicalTableConfig.pageSize, physicalTableConfig.pageNum * physicalTableConfig.pageSize)"
              :config="physicalTableConfig"
              @sortChange="physicalSortChange"
            >
            </hite-static-table>
          </el-tab-pane>
          <el-tab-pane label="光口" name="sfp" v-if="sfpPage && sfpPage.length > 0">
            <hite-static-table
              ref="sfpTable"
              :value="sfpPageCopy.slice((sfpTableConfig.pageNum - 1) * sfpTableConfig.pageSize, sfpTableConfig.pageNum * sfpTableConfig.pageSize)"
              :config="sfpTableConfig"
              @sortChange="sftSortChange"
            >
            </hite-static-table>
          </el-tab-pane>
          <el-tab-pane label="逻辑口" name="logic" v-if="logicPage && logicPage.length > 0">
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
          :page-sizes="[15, 30, 50, 100]"
          :page-size="physicalTableConfig.pageSize"
          layout="total, sizes, prev, pager, next, jumper"
          :total="physicalTableConfig.total"
          popper-class="select_bottom"
          v-if="activeName === 'physical' && physicalPage && physicalPage.length > 0"
        >
        </el-pagination>
        <el-pagination
          @size-change="sfpHandleSizeChange"
          @current-change="sfpHandleCurrentChange"
          :current-page.sync="sfpTableConfig.pageNum"
          :page-sizes="[15, 30, 50, 100]"
          :page-size="sfpTableConfig.pageSize"
          layout="total, sizes, prev, pager, next, jumper"
          :total="sfpTableConfig.total"
          popper-class="select_bottom"
          v-else-if="activeName === 'sfp' && sfpPage && sfpPage.length > 0"
        >
        </el-pagination>
        <el-pagination
          @size-change="logicHandleSizeChange"
          @current-change="logicHandleCurrentChange"
          :current-page.sync="logicTableConfig.pageNum"
          :page-sizes="[15, 30, 50, 100]"
          :page-size="logicTableConfig.pageSize"
          layout="total, sizes, prev, pager, next, jumper"
          :total="logicTableConfig.total"
          popper-class="select_bottom"
          v-else-if="activeName === 'logic' && logicPage && logicPage.length > 0"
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
        activeName: 'physical',
        physicalTableConfig: {
          selectMode: false,
          columns: [],
          tableHeight: undefined,
          sort: { column: 'ifIndex', order: 'asc' },
          stripe: false,
          showIndex: true,
          pageNum: 1,
          pageSize: 15,
        },
        physicalColumns: [
          { name: "ifIndex", label: "端口索引", width: 100 },
          { name: "ifDescr", label: "端口名称", width: 100 },
          { name: "vlan", label: "Vlans", width: 100},
          { name: "ifAdminStatus", label: "管理状态", type: "enum", enum: "port_admin_status", width: 100 },
          { name: "ifOperStatus", label: "运行状态", type: "enum", enum: "port_status", width: 100 },
          { name: "ifPromiscuousMode", label: "混杂模式", type: "enum", enum: "port_promiscuous_mode", width: 100 },
          { name: "ifLinkUpDownTrapEnable", label: "接收Trap开启", type: "enum", enum: "port_trap_enable", width: 130 },
          { name: "ifSpeed", label: "带宽", width: 80 },
          { name: "bwUsage", label: "负载", width: 100 },
          { name: "flowRate", label: "流量速率", width: 100 },
          { name: "per", label: "丢包率", width: 100 },
          { name: "ber", label: "误码率", width: 100 },
        ],
        physicalPage: [],
        physicalPageCopy: [],
        sfpTableConfig: {
          selectMode: false,
          columns: [],
          tableHeight: undefined,
          sort: { column: 'id', order: 'asc' },
          stripe: false,
          showIndex: true,
          pageNum: 1,
          pageSize: 15,
        },
        sfpColumns: [
          { name: "id", label: "标识", width: 80 },
          { name: "mediaType", label: "介质类型", type: "enum", enum: "sfp_media_type", width: 100 },
          { name: "connector", label: "连接器类型", type: "enum", enum: "sfp_connector_type", width: 110},
          { name: "vendorOUI", label: "供应商标识", width: 110 },
          { name: "vendorName", label: "供应商名称", width: 110 },
          { name: "pn", label: "原厂部件号", width: 110 },
          { name: "partRev", label: "原厂修订号", width: 110 },
          { name: "sn", label: "序列号", width: 100 },
          { name: "dateCode", label: "日期代码", width: 100 },
          { name: "infoVersion", label: "版本", width: 80 },
          { name: "infoPartNumber", label: "部件号", width: 100 },
          { name: "infoPartId", label: "部件标识", width: 100 },
        ],
        sfpPage: [],
        sfpPageCopy: [],
        logicTableConfig: {
          selectMode: false,
          columns: [],
          tableHeight: undefined,
          sort: { column: 'ifIndex', order: 'asc' },
          stripe: false,
          showIndex: true,
          pageNum: 1,
          pageSize: 15,
        },
        logicColumns: [
          { name: "ifIndex", label: "索引", width: 80 },
          { name: "ifDescr", label: "端口名称", width: 120 },
          { name: "ifAdminStatus", label: "管理状态", type: "enum", enum: "port_admin_status", width: 100 },
          { name: "ifOperStatus", label: "运行状态", type: "enum", enum: "port_status", width: 100 },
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
        this.repaitTable()
        this.$nextTick(() => {
          const tableHeight = document.querySelector('.tabs-frame')? (document.querySelector('.tabs-frame').clientHeight - 40): 0
          this.physicalTableConfig.tableHeight = tableHeight
          this.sfpTableConfig.tableHeight = tableHeight
          this.logicTableConfig.tableHeight = tableHeight
        })
      },
      repaitTable() {
        const res ={
          "unit": {
              "logic": {
                  "ifIndex": "",
                  "ifAdminStatus": "",
                  "ifHCOutUcastPkts": "pps",
                  "ifType": "",
                  "ifPromiscuousMode": "",
                  "ifSpeed": "mbps",
                  "ifHCInOctets": "bps",
                  "ifHCInMulticastPkts": "pps",
                  "ifDescr": "",
                  "ifHCOutMulticastPkts": "pps",
                  "ifHCInBroadcastPkts": "pps",
                  "ifHCOutBroadcastPkts": "pps",
                  "flowRate": "bps",
                  "ifHCOutOctets": "bps",
                  "bwUsage": "%",
                  "ifOperStatus": "",
                  "ifLinkUpDownTrapEnable": "",
                  "ifHCInUcastPkts": "pps"
              },
              "physical": {
                  "ifIndex": "",
                  "ifAdminStatus": "",
                  "ifHCOutUcastPkts": "pps",
                  "ifType": "",
                  "ifPromiscuousMode": "",
                  "ifSpeed": "mbps",
                  "ifHCInOctets": "bps",
                  "ifHCInMulticastPkts": "pps",
                  "ifDescr": "",
                  "ifHCOutMulticastPkts": "pps",
                  "ifHCInBroadcastPkts": "pps",
                  "ifHCOutBroadcastPkts": "pps",
                  "flowRate": "bps",
                  "ifHCOutOctets": "bps",
                  "bwUsage": "%",
                  "ifOperStatus": "",
                  "ifLinkUpDownTrapEnable": "",
                  "ifHCInUcastPkts": "pps"
              }
          },
          "logic": [
              {
                  "ifAdminStatus": 1,
                  "ifIndex": 57,
                  "_index": "57",
                  "ifPromiscuousMode": 2,
                  "ifType": 1,
                  "ifSpeed": 0,
                  "ifOperStatus": 1,
                  "ifLinkUpDownTrapEnable": 1,
                  "ifDescr": "CPU Interface for Module: 4 Port: 1",
                  "ifHCOutUcastPkts": 14,
                  "ifHCInOctets": 5245,
                  "ifHCInMulticastPkts": 27,
                  "ifHCOutMulticastPkts": 28,
                  "ifHCInBroadcastPkts": 0,
                  "ifHCOutBroadcastPkts": 0,
                  "ifHCOutOctets": 5324,
                  "bwUsage": 0,
                  "ifHCInUcastPkts": 13,
                  "flowRate": 10569,
                  "vlan": "Vlan1",
                  "lagId": "1/1",
                  "type": "逻辑口"
              },
              {
                  "ifAdminStatus": 1,
                  "ifIndex": 58,
                  "_index": "58",
                  "ifPromiscuousMode": 1,
                  "ifType": 161,
                  "ifOperStatus": 1,
                  "ifLinkUpDownTrapEnable": 1,
                  "ifDescr": " Link Aggregate",
                  "ifHCOutUcastPkts": 17,
                  "ifHCOutMulticastPkts": 16,
                  "ifHCInBroadcastPkts": 0,
                  "ifHCOutBroadcastPkts": 4,
                  "ifHCInOctets": 3127,
                  "ifHCOutOctets": 5231,
                  "bwUsage": 0,
                  "ifHCInUcastPkts": 17,
                  "ifHCInMulticastPkts": 1,
                  "flowRate": 8358,
                  "vlan": "Vlan1",
                  "lagId": "1/1",
                  "type": "逻辑口"
              }
          ],
          "physical": [
              {
                  "ifAdminStatus": 1,
                  "ifIndex": 1,
                  "_index": "1",
                  "ifPromiscuousMode": 1,
                  "ifType": 6,
                  "ifSpeed": 1000,
                  "ifOperStatus": 1,
                  "ifLinkUpDownTrapEnable": 1,
                  "ifDescr": "Module: 1 Port: 1 - 1 Gbit",
                  "ifHCOutUcastPkts": 0,
                  "ifHCInOctets": 575,
                  "ifHCInMulticastPkts": 8,
                  "ifHCOutMulticastPkts": 22,
                  "ifHCInBroadcastPkts": 0,
                  "ifHCOutBroadcastPkts": 4,
                  "ifHCOutOctets": 2927,
                  "bwUsage": 0,
                  "ifHCInUcastPkts": 0,
                  "flowRate": 3502,
                  "vlan": "Vlan1",
                  "lagId": "1/1",
                  "type": "电口"
              },
              {
                  "ifAdminStatus": 1,
                  "ifIndex": 2,
                  "_index": "2",
                  "ifPromiscuousMode": 1,
                  "ifType": 6,
                  "ifSpeed": 1000,
                  "ifOperStatus": 1,
                  "ifLinkUpDownTrapEnable": 1,
                  "ifDescr": "Module: 1 Port: 2 - 1 Gbit",
                  "ifHCOutUcastPkts": 53,
                  "ifHCInOctets": 9486,
                  "ifHCInMulticastPkts": 23,
                  "ifHCOutMulticastPkts": 8,
                  "ifHCInBroadcastPkts": 4,
                  "ifHCOutBroadcastPkts": 0,
                  "ifHCOutOctets": 7319,
                  "bwUsage": 0,
                  "ifHCInUcastPkts": 54,
                  "flowRate": 16805,
                  "vlan": "Vlan1",
                  "lagId": "1/1",
                  "type": "电口"
              },
              {
                  "ifAdminStatus": 1,
                  "ifIndex": 3,
                  "_index": "3",
                  "ifPromiscuousMode": 1,
                  "ifType": 6,
                  "ifSpeed": 0,
                  "ifOperStatus": 2,
                  "ifLinkUpDownTrapEnable": 1,
                  "ifDescr": "Module: 1 Port: 3 - 1 Gbit",
                  "ifHCOutUcastPkts": 0,
                  "ifHCInOctets": 0,
                  "ifHCInMulticastPkts": 0,
                  "ifHCOutMulticastPkts": 0,
                  "ifHCInBroadcastPkts": 0,
                  "ifHCOutBroadcastPkts": 0,
                  "ifHCOutOctets": 0,
                  "bwUsage": 0,
                  "ifHCInUcastPkts": 0,
                  "flowRate": 0,
                  "vlan": "Vlan1",
                  "lagId": "1/1",
                  "type": "电口"
              },
              {
                  "ifAdminStatus": 1,
                  "ifIndex": 4,
                  "_index": "4",
                  "ifPromiscuousMode": 1,
                  "ifType": 6,
                  "ifSpeed": 0,
                  "ifOperStatus": 2,
                  "ifLinkUpDownTrapEnable": 1,
                  "ifDescr": "Module: 1 Port: 4 - 1 Gbit",
                  "ifHCOutUcastPkts": 0,
                  "ifHCInOctets": 0,
                  "ifHCInMulticastPkts": 0,
                  "ifHCOutMulticastPkts": 0,
                  "ifHCInBroadcastPkts": 0,
                  "ifHCOutBroadcastPkts": 0,
                  "ifHCOutOctets": 0,
                  "bwUsage": 0,
                  "ifHCInUcastPkts": 0,
                  "flowRate": 0,
                  "vlan": "Vlan1",
                  "lagId": "1/1",
                  "type": "电口"
              },
              {
                  "ifAdminStatus": 1,
                  "ifIndex": 5,
                  "_index": "5",
                  "ifPromiscuousMode": 1,
                  "ifType": 6,
                  "ifSpeed": 100,
                  "ifOperStatus": 1,
                  "ifLinkUpDownTrapEnable": 1,
                  "ifDescr": "Module: 1 Port: 5 - 10/100 Mbit TX",
                  "ifHCOutUcastPkts": 0,
                  "ifHCInOctets": 4815,
                  "ifHCInMulticastPkts": 39,
                  "ifHCOutMulticastPkts": 25,
                  "ifHCInBroadcastPkts": 4,
                  "ifHCOutBroadcastPkts": 0,
                  "ifHCOutOctets": 2460,
                  "bwUsage": 0,
                  "ifHCInUcastPkts": 0,
                  "flowRate": 7275,
                  "vlan": "Vlan1",
                  "lagId": "1/1",
                  "type": "电口"
              },
              {
                  "ifAdminStatus": 1,
                  "ifIndex": 6,
                  "_index": "6",
                  "ifPromiscuousMode": 1,
                  "ifType": 6,
                  "ifSpeed": 100,
                  "ifOperStatus": 1,
                  "ifLinkUpDownTrapEnable": 1,
                  "ifDescr": "Module: 1 Port: 6 - 10/100 Mbit TX",
                  "ifHCOutUcastPkts": 22,
                  "ifHCInOctets": 1631,
                  "ifHCInMulticastPkts": 0,
                  "ifHCOutMulticastPkts": 14,
                  "ifHCInBroadcastPkts": 0,
                  "ifHCOutBroadcastPkts": 4,
                  "ifHCOutOctets": 3909,
                  "bwUsage": 0,
                  "ifHCInUcastPkts": 22,
                  "flowRate": 5540,
                  "vlan": "Vlan1",
                  "lagId": "1/1",
                  "type": "电口"
              },
              {
                  "ifAdminStatus": 1,
                  "ifIndex": 7,
                  "_index": "7",
                  "ifPromiscuousMode": 1,
                  "ifType": 6,
                  "ifSpeed": 100,
                  "ifOperStatus": 1,
                  "ifLinkUpDownTrapEnable": 1,
                  "ifDescr": "Module: 1 Port: 7 - 10/100 Mbit TX",
                  "ifHCOutUcastPkts": 6,
                  "ifHCInOctets": 1556,
                  "ifHCInMulticastPkts": 0,
                  "ifHCOutMulticastPkts": 8,
                  "ifHCInBroadcastPkts": 0,
                  "ifHCOutBroadcastPkts": 1,
                  "ifHCOutOctets": 2273,
                  "bwUsage": 0,
                  "ifHCInUcastPkts": 8,
                  "flowRate": 3829,
                  "vlan": "Vlan1",
                  "lagId": "1/1",
                  "type": "电口"
              },
              {
                  "ifAdminStatus": 1,
                  "ifIndex": 8,
                  "_index": "8",
                  "ifPromiscuousMode": 1,
                  "ifType": 6,
                  "ifSpeed": 100,
                  "ifOperStatus": 1,
                  "ifLinkUpDownTrapEnable": 1,
                  "ifDescr": "Module: 1 Port: 8 - 10/100 Mbit TX",
                  "ifHCOutUcastPkts": 10,
                  "ifHCInOctets": 1571,
                  "ifHCInMulticastPkts": 0,
                  "ifHCOutMulticastPkts": 7,
                  "ifHCInBroadcastPkts": 0,
                  "ifHCOutBroadcastPkts": 2,
                  "ifHCOutOctets": 2958,
                  "bwUsage": 0,
                  "ifHCInUcastPkts": 8,
                  "flowRate": 4529,
                  "vlan": "Vlan1",
                  "lagId": "1/1",
                  "type": "电口"
              },
              {
                  "ifAdminStatus": 1,
                  "ifIndex": 9,
                  "_index": "9",
                  "ifPromiscuousMode": 1,
                  "ifType": 6,
                  "ifSpeed": 0,
                  "ifOperStatus": 2,
                  "ifLinkUpDownTrapEnable": 1,
                  "ifDescr": "Module: 1 Port: 9 - 10/100 Mbit TX",
                  "ifHCOutUcastPkts": 0,
                  "ifHCInOctets": 0,
                  "ifHCInMulticastPkts": 0,
                  "ifHCOutMulticastPkts": 0,
                  "ifHCInBroadcastPkts": 0,
                  "ifHCOutBroadcastPkts": 0,
                  "ifHCOutOctets": 0,
                  "bwUsage": 0,
                  "ifHCInUcastPkts": 0,
                  "flowRate": 0,
                  "vlan": "Vlan1",
                  "lagId": "1/1",
                  "type": "电口"
              },
              {
                  "ifAdminStatus": 1,
                  "ifIndex": 10,
                  "_index": "10",
                  "ifPromiscuousMode": 1,
                  "ifType": 6,
                  "ifSpeed": 0,
                  "ifOperStatus": 2,
                  "ifLinkUpDownTrapEnable": 1,
                  "ifDescr": "Module: 1 Port: 10 - 10/100 Mbit TX",
                  "ifHCOutUcastPkts": 0,
                  "ifHCInOctets": 0,
                  "ifHCInMulticastPkts": 0,
                  "ifHCOutMulticastPkts": 0,
                  "ifHCInBroadcastPkts": 0,
                  "ifHCOutBroadcastPkts": 0,
                  "ifHCOutOctets": 0,
                  "bwUsage": 0,
                  "ifHCInUcastPkts": 0,
                  "flowRate": 0,
                  "vlan": "Vlan1",
                  "lagId": "1/1",
                  "type": "电口"
              },
              {
                  "ifAdminStatus": 1,
                  "ifIndex": 11,
                  "_index": "11",
                  "ifPromiscuousMode": 1,
                  "ifType": 6,
                  "ifSpeed": 0,
                  "ifOperStatus": 2,
                  "ifLinkUpDownTrapEnable": 1,
                  "ifDescr": "Module: 1 Port: 11 - 10/100 Mbit TX",
                  "ifHCOutUcastPkts": 0,
                  "ifHCInOctets": 0,
                  "ifHCInMulticastPkts": 0,
                  "ifHCOutMulticastPkts": 0,
                  "ifHCInBroadcastPkts": 0,
                  "ifHCOutBroadcastPkts": 0,
                  "ifHCOutOctets": 0,
                  "bwUsage": 0,
                  "ifHCInUcastPkts": 0,
                  "flowRate": 0,
                  "vlan": "Vlan1",
                  "lagId": "1/1",
                  "type": "电口"
              },
              {
                  "ifAdminStatus": 1,
                  "ifIndex": 12,
                  "_index": "12",
                  "ifPromiscuousMode": 1,
                  "ifType": 6,
                  "ifSpeed": 0,
                  "ifOperStatus": 2,
                  "ifLinkUpDownTrapEnable": 1,
                  "ifDescr": "Module: 1 Port: 12 - 10/100 Mbit TX",
                  "ifHCOutUcastPkts": 0,
                  "ifHCInOctets": 0,
                  "ifHCInMulticastPkts": 0,
                  "ifHCOutMulticastPkts": 0,
                  "ifHCInBroadcastPkts": 0,
                  "ifHCOutBroadcastPkts": 0,
                  "ifHCOutOctets": 0,
                  "bwUsage": 0,
                  "ifHCInUcastPkts": 0,
                  "flowRate": 0,
                  "vlan": "Vlan1",
                  "lagId": "1/1",
                  "type": "电口"
              },
              {
                  "ifAdminStatus": 1,
                  "ifIndex": 13,
                  "_index": "13",
                  "ifPromiscuousMode": 1,
                  "ifType": 6,
                  "ifSpeed": 0,
                  "ifOperStatus": 2,
                  "ifLinkUpDownTrapEnable": 1,
                  "ifDescr": "Module: 1 Port: 13 - 10/100 Mbit TX",
                  "ifHCOutUcastPkts": 0,
                  "ifHCInOctets": 0,
                  "ifHCInMulticastPkts": 0,
                  "ifHCOutMulticastPkts": 0,
                  "ifHCInBroadcastPkts": 0,
                  "ifHCOutBroadcastPkts": 0,
                  "ifHCOutOctets": 0,
                  "bwUsage": 0,
                  "ifHCInUcastPkts": 0,
                  "flowRate": 0,
                  "vlan": "Vlan1",
                  "lagId": "1/1",
                  "type": "电口"
              },
              {
                  "ifAdminStatus": 1,
                  "ifIndex": 14,
                  "_index": "14",
                  "ifPromiscuousMode": 1,
                  "ifType": 6,
                  "ifSpeed": 0,
                  "ifOperStatus": 2,
                  "ifLinkUpDownTrapEnable": 1,
                  "ifDescr": "Module: 1 Port: 14 - 10/100 Mbit TX",
                  "ifHCOutUcastPkts": 0,
                  "ifHCInOctets": 0,
                  "ifHCInMulticastPkts": 0,
                  "ifHCOutMulticastPkts": 0,
                  "ifHCInBroadcastPkts": 0,
                  "ifHCOutBroadcastPkts": 0,
                  "ifHCOutOctets": 0,
                  "bwUsage": 0,
                  "ifHCInUcastPkts": 0,
                  "flowRate": 0,
                  "vlan": "Vlan1",
                  "lagId": "1/1",
                  "type": "电口"
              },
              {
                  "ifAdminStatus": 1,
                  "ifIndex": 15,
                  "_index": "15",
                  "ifPromiscuousMode": 1,
                  "ifType": 6,
                  "ifSpeed": 0,
                  "ifOperStatus": 2,
                  "ifLinkUpDownTrapEnable": 1,
                  "ifDescr": "Module: 1 Port: 15 - 10/100 Mbit TX",
                  "ifHCOutUcastPkts": 0,
                  "ifHCInOctets": 0,
                  "ifHCInMulticastPkts": 0,
                  "ifHCOutMulticastPkts": 0,
                  "ifHCInBroadcastPkts": 0,
                  "ifHCOutBroadcastPkts": 0,
                  "ifHCOutOctets": 0,
                  "bwUsage": 0,
                  "ifHCInUcastPkts": 0,
                  "flowRate": 0,
                  "vlan": "Vlan1",
                  "lagId": "1/1",
                  "type": "电口"
              },
              {
                  "ifAdminStatus": 1,
                  "ifIndex": 16,
                  "_index": "16",
                  "ifPromiscuousMode": 1,
                  "ifType": 6,
                  "ifSpeed": 0,
                  "ifOperStatus": 2,
                  "ifLinkUpDownTrapEnable": 1,
                  "ifDescr": "Module: 1 Port: 16 - 10/100 Mbit TX",
                  "ifHCOutUcastPkts": 0,
                  "ifHCInOctets": 0,
                  "ifHCInMulticastPkts": 0,
                  "ifHCOutMulticastPkts": 0,
                  "ifHCInBroadcastPkts": 0,
                  "ifHCOutBroadcastPkts": 0,
                  "ifHCOutOctets": 0,
                  "bwUsage": 0,
                  "ifHCInUcastPkts": 0,
                  "flowRate": 0,
                  "vlan": "Vlan1",
                  "lagId": "1/1",
                  "type": "电口"
              },
              {
                  "ifAdminStatus": 1,
                  "ifIndex": 17,
                  "_index": "17",
                  "ifPromiscuousMode": 1,
                  "ifType": 6,
                  "ifSpeed": 0,
                  "ifOperStatus": 2,
                  "ifLinkUpDownTrapEnable": 1,
                  "ifDescr": "Module: 1 Port: 17 - 10/100 Mbit TX",
                  "ifHCOutUcastPkts": 0,
                  "ifHCInOctets": 0,
                  "ifHCInMulticastPkts": 0,
                  "ifHCOutMulticastPkts": 0,
                  "ifHCInBroadcastPkts": 0,
                  "ifHCOutBroadcastPkts": 0,
                  "ifHCOutOctets": 0,
                  "bwUsage": 0,
                  "ifHCInUcastPkts": 0,
                  "flowRate": 0,
                  "vlan": "Vlan1",
                  "lagId": "1/1",
                  "type": "电口"
              },
              {
                  "ifAdminStatus": 1,
                  "ifIndex": 18,
                  "_index": "18",
                  "ifPromiscuousMode": 1,
                  "ifType": 6,
                  "ifSpeed": 0,
                  "ifOperStatus": 2,
                  "ifLinkUpDownTrapEnable": 1,
                  "ifDescr": "Module: 1 Port: 18 - 10/100 Mbit TX",
                  "ifHCOutUcastPkts": 0,
                  "ifHCInOctets": 0,
                  "ifHCInMulticastPkts": 0,
                  "ifHCOutMulticastPkts": 0,
                  "ifHCInBroadcastPkts": 0,
                  "ifHCOutBroadcastPkts": 0,
                  "ifHCOutOctets": 0,
                  "bwUsage": 0,
                  "ifHCInUcastPkts": 0,
                  "flowRate": 0,
                  "vlan": "Vlan1",
                  "lagId": "1/1",
                  "type": "电口"
              },
              {
                  "ifAdminStatus": 1,
                  "ifIndex": 19,
                  "_index": "19",
                  "ifPromiscuousMode": 1,
                  "ifType": 6,
                  "ifSpeed": 0,
                  "ifOperStatus": 2,
                  "ifLinkUpDownTrapEnable": 1,
                  "ifDescr": "Module: 1 Port: 19 - 10/100 Mbit TX",
                  "ifHCOutUcastPkts": 0,
                  "ifHCInOctets": 0,
                  "ifHCInMulticastPkts": 0,
                  "ifHCOutMulticastPkts": 0,
                  "ifHCInBroadcastPkts": 0,
                  "ifHCOutBroadcastPkts": 0,
                  "ifHCOutOctets": 0,
                  "bwUsage": 0,
                  "ifHCInUcastPkts": 0,
                  "flowRate": 0,
                  "vlan": "Vlan1",
                  "lagId": "1/1",
                  "type": "电口"
              },
              {
                  "ifAdminStatus": 1,
                  "ifIndex": 22,
                  "_index": "22",
                  "ifPromiscuousMode": 1,
                  "ifType": 6,
                  "ifSpeed": 0,
                  "ifOperStatus": 2,
                  "ifLinkUpDownTrapEnable": 1,
                  "ifDescr": "Module: 1 Port: 22 - 10/100 Mbit TX",
                  "ifHCOutUcastPkts": 0,
                  "ifHCInOctets": 0,
                  "ifHCInMulticastPkts": 0,
                  "ifHCOutMulticastPkts": 0,
                  "ifHCInBroadcastPkts": 0,
                  "ifHCOutBroadcastPkts": 0,
                  "ifHCOutOctets": 0,
                  "bwUsage": 0,
                  "ifHCInUcastPkts": 0,
                  "flowRate": 0,
                  "vlan": "Vlan1",
                  "lagId": "1/1",
                  "type": "电口"
              },
              {
                  "ifAdminStatus": 1,
                  "ifIndex": 23,
                  "_index": "23",
                  "ifPromiscuousMode": 1,
                  "ifType": 6,
                  "ifSpeed": 0,
                  "ifOperStatus": 2,
                  "ifLinkUpDownTrapEnable": 1,
                  "ifDescr": "Module: 1 Port: 23 - 10/100 Mbit TX",
                  "ifHCOutUcastPkts": 0,
                  "ifHCInOctets": 0,
                  "ifHCInMulticastPkts": 0,
                  "ifHCOutMulticastPkts": 0,
                  "ifHCInBroadcastPkts": 0,
                  "ifHCOutBroadcastPkts": 0,
                  "ifHCOutOctets": 0,
                  "bwUsage": 0,
                  "ifHCInUcastPkts": 0,
                  "flowRate": 0,
                  "vlan": "Vlan1",
                  "lagId": "1/1",
                  "type": "电口"
              },
              {
                  "ifAdminStatus": 1,
                  "ifIndex": 24,
                  "_index": "24",
                  "ifPromiscuousMode": 1,
                  "ifType": 6,
                  "ifSpeed": 0,
                  "ifOperStatus": 2,
                  "ifLinkUpDownTrapEnable": 1,
                  "ifDescr": "Module: 1 Port: 24 - 10/100 Mbit TX",
                  "ifHCOutUcastPkts": 0,
                  "ifHCInOctets": 0,
                  "ifHCInMulticastPkts": 0,
                  "ifHCOutMulticastPkts": 0,
                  "ifHCInBroadcastPkts": 0,
                  "ifHCOutBroadcastPkts": 0,
                  "ifHCOutOctets": 0,
                  "bwUsage": 0,
                  "ifHCInUcastPkts": 0,
                  "flowRate": 0,
                  "vlan": "Vlan1",
                  "lagId": "1/1",
                  "type": "电口"
              },
              {
                  "ifAdminStatus": 1,
                  "ifIndex": 25,
                  "_index": "25",
                  "ifPromiscuousMode": 1,
                  "ifType": 6,
                  "ifSpeed": 0,
                  "ifOperStatus": 2,
                  "ifLinkUpDownTrapEnable": 1,
                  "ifDescr": "Module: 1 Port: 25 - 10/100 Mbit TX",
                  "ifHCOutUcastPkts": 0,
                  "ifHCInOctets": 0,
                  "ifHCInMulticastPkts": 0,
                  "ifHCOutMulticastPkts": 0,
                  "ifHCInBroadcastPkts": 0,
                  "ifHCOutBroadcastPkts": 0,
                  "ifHCOutOctets": 0,
                  "bwUsage": 0,
                  "ifHCInUcastPkts": 0,
                  "flowRate": 0,
                  "vlan": "Vlan1",
                  "lagId": "1/1",
                  "type": "电口"
              }
          ]
        }
        this.physicalPage = res.physical? res.physical: []
        this.physicalPageCopy = JSON.parse(JSON.stringify(this.physicalPage))
        this.physicalTableConfig.total = this.physicalPage.length
        this.physicalTableConfig.columns = JSON.parse(JSON.stringify(this.physicalColumns))
        this.sfpPage = res.sfp? res.sfp: []
        this.sfpPageCopy = JSON.parse(JSON.stringify(this.sfpPage))
        this.sfpTableConfig.total = this.sfpPage.length
        this.sfpTableConfig.columns = JSON.parse(JSON.stringify(this.sfpColumns))
        this.logicPage = res.logic? res.logic: []
        this.logicPageCopy = JSON.parse(JSON.stringify(this.logicPage))
        this.logicTableConfig.total = this.logicPage.length
        this.logicTableConfig.columns = JSON.parse(JSON.stringify(this.logicColumns))
        if(res.unit) {
          if(res.unit.physical) {
            for (let [k, v] of Object.entries(res.unit.physical)) {
              const col = this.physicalTableConfig.columns.find(c=> c.name === k)
              if(col && v != null && v != '') {
                col.label = col.label + '('+ v +')'
                col.width += 50
              }
            }
          }
          if(res.unit.sfp) {
            for (let [k, v] of Object.entries(res.unit.sfp)) {
              const col = this.sfpTableConfig.columns.find(c=> c.name === k)
              if(col && v != null && v != '') {
                col.label = col.label + '('+ v +')'
                col.width += 50
              }
            }
          }
          if(res.unit.logic) {
            for (let [k, v] of Object.entries(res.unit.logic)) {
              const col = this.logicTableConfig.columns.find(c=> c.name === k)
              if(col && v != null && v != '') {
                col.label = col.label + '('+ v +')'
                col.width += 50
              }
            }
          }
        }
        
        this.activeName = this.physicalTableConfig.total > 0? 'physical': this.sfpTableConfig.total > 0? 'sfp': this.logicTableConfig.total > 0? 'logic': ''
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