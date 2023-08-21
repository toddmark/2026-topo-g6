<template>
  <div class="table-container">
    <resource-select v-model="settingData.resourceId" :meta="'Resource'" :readonly="true"></resource-select>
    <div class="table-wrapper">
      <div class="table-content">
        <hite-static-table
          ref="singleTable"
          :value="singlePage.slice((singleTableConfig.pageNum - 1) * singleTableConfig.pageSize, singleTableConfig.pageNum * singleTableConfig.pageSize)"
          :config="singleTableConfig"
          v-if="settingData.indicatorType === 'struct'"
        >
          <template v-slot:row="data">
            <span v-if="data.column.name =='value'">
              {{ data.row.value + data.row.unit }}
            </span>
          </template>
        </hite-static-table>
        <hite-static-table
          ref="multiTable"
          :value="multiPage.slice((multiTableConfig.pageNum - 1) * multiTableConfig.pageSize, multiTableConfig.pageNum * multiTableConfig.pageSize)"
          :config="multiTableConfig"
          v-else
        >
        </hite-static-table>
      </div>
      <div class="pagination">
        <el-pagination
          @size-change="singleHandleSizeChange"
          @current-change="singleHandleCurrentChange"
          :current-page.sync="singleTableConfig.pageNum"
          :page-sizes="[2,10, 20, 50, 100]"
          :page-size="singleTableConfig.pageSize"
          layout="total, sizes, prev, pager, next, jumper"
          :total="singleTableConfig.total"
          popper-class="select_bottom"
          v-if="settingData.indicatorType === 'struct'"
        >
        </el-pagination>
        <el-pagination
          @size-change="multiHandleSizeChange"
          @current-change="multiHandleCurrentChange"
          :current-page.sync="multiTableConfig.pageNum"
          :page-sizes="[2,10, 20, 50, 100]"
          :page-size="multiTableConfig.pageSize"
          layout="total, sizes, prev, pager, next, jumper"
          :total="multiTableConfig.total"
          popper-class="select_bottom"
          v-else
        >
        </el-pagination>
      </div>
    </div>
  </div>
</template>
<script>
   import widgetService from '@/api/home/widget/widgetService.js';
   import ResourceSelect from "@/app/components/resource/select/index.vue";

   export default {
    name: 'tableChart',
    components: {
      ResourceSelect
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
        singleTableConfig: {
          selectMode: false,
          columns:[
            { name: "indicatorLabel", label: "指标名称", width: 100 },
            { name: "indicatorItemLabel", label: "指标项名称", width: 100 },
            { name: "value", label: "值", type: 'template', width: 100 }
          ],
          tableHeight: undefined,
          sort: { column: 'value', order: 'desc' },
          stripe: false,
          pageNum: 1,
          pageSize: 10,
        },
        multiTableConfig: {
          selectMode: false,
          columns:[],
          tableHeight: undefined,
          sort: {},
          stripe: false,
          pageNum: 1,
          pageSize: 10,
        },
        singlePage: [],
        singlePageCopy: [],
        multiPage: [],
        multiPageCopy: [],
      }
    },
    mounted() {
      this.init()
    },
    methods: {
      init() {
        this.repaitTable()
      },
      repaitTable() {
        if (this.settingData.indicatorType === 'struct') { // 单实例
          this.singlePage = [
            {
                "indicatorItemLabel": "CPU使用率",
                "indicatorItemName": "cpuUsage",
                "indicatorLabel": "设备性能",
                "indicatorName": "sw_devperf",
                "key": "",
                "resourceId": 1,
                "time": 1691390878279,
                "unit": "%",
                "value": "6"
            },
            {
                "indicatorItemLabel": "内存总数",
                "indicatorItemName": "memTotal",
                "indicatorLabel": "设备性能",
                "indicatorName": "sw_devperf",
                "key": "",
                "resourceId": 1,
                "time": 1691390878279,
                "unit": "Byte",
                "value": "524288"
            },
            {
                "indicatorItemLabel": "内存使用率",
                "indicatorItemName": "memUsage",
                "indicatorLabel": "设备性能",
                "indicatorName": "sw_devperf",
                "key": "",
                "resourceId": 1,
                "time": 1691390878279,
                "unit": "%",
                "value": "12"
            },
            {
                "indicatorItemLabel": "MAC地址",
                "indicatorItemName": "addr",
                "indicatorLabel": "设备信息",
                "indicatorName": "sw_devinfo",
                "key": "",
                "resourceId": 1,
                "time": 1691390883390,
                "unit": "",
                "value": "00:22:6f:2c:36:76"
            },
            {
                "indicatorItemLabel": "联系方式",
                "indicatorItemName": "contact",
                "indicatorLabel": "设备信息",
                "indicatorName": "sw_devinfo",
                "key": "",
                "resourceId": 1,
                "time": 1691390883390,
                "unit": "",
                "value": "ShangHaiChina"
            },
            {
                "indicatorItemLabel": "说明",
                "indicatorItemName": "desc",
                "indicatorLabel": "设备信息",
                "indicatorName": "sw_devinfo",
                "key": "",
                "resourceId": 1,
                "time": 1691390883390,
                "unit": "",
                "value": "10PORT"
            },
            {
                "indicatorItemLabel": "软件版本",
                "indicatorItemName": "fmVersion",
                "indicatorLabel": "设备信息",
                "indicatorName": "sw_devinfo",
                "key": "",
                "resourceId": 1,
                "time": 1691390883390,
                "unit": "",
                "value": "1.0.0 B2020120604R0A00000"
            },
            {
                "indicatorItemLabel": "硬件版本",
                "indicatorItemName": "hwVersion",
                "indicatorLabel": "设备信息",
                "indicatorName": "sw_devinfo",
                "key": "",
                "resourceId": 1,
                "time": 1691390883390,
                "unit": "",
                "value": "V1.0.0"
            },
            {
                "indicatorItemLabel": "型号",
                "indicatorItemName": "model",
                "indicatorLabel": "设备信息",
                "indicatorName": "sw_devinfo",
                "key": "",
                "resourceId": 1,
                "time": 1691390883390,
                "unit": "",
                "value": "ManagedSwitch2"
            },
            {
                "indicatorItemLabel": "名称",
                "indicatorItemName": "name",
                "indicatorLabel": "设备信息",
                "indicatorName": "sw_devinfo",
                "key": "",
                "resourceId": 1,
                "time": 1691390883390,
                "unit": "",
                "value": "04"
            },
            {
                "indicatorItemLabel": "端口数",
                "indicatorItemName": "portNum",
                "indicatorLabel": "设备信息",
                "indicatorName": "sw_devinfo",
                "key": "",
                "resourceId": 1,
                "time": 1691390883390,
                "unit": "",
                "value": "10"
            },
            {
                "indicatorItemLabel": "序列号",
                "indicatorItemName": "sn",
                "indicatorLabel": "设备信息",
                "indicatorName": "sw_devinfo",
                "key": "",
                "resourceId": 1,
                "time": 1691390883390,
                "unit": "",
                "value": "YBA0615000743"
            }
          ]
          this.singleTableConfig.total = this.singlePage.length
        } else { // 多实例
          this.multiTableConfig.columns = [
            {
              name: 'bcastAddr',
              label: '广播地址',
              width: 100
            },
            {
              name: 'ifIndex',
              label: '端口索引',
              width: 100
            },
            {
              name: 'netMask',
              label: '子网掩码',
              width: 100
            },
            {
              name: 'addr',
              label: 'IP地址',
              width: 100
            }
          ]
          this.multiPage = [
            {
                "bcastAddr": "1",
                "ifIndex": "4098",
                "_index": "192.168.200.2",
                "netMask": "255.255.255.0",
                "addr": "192.168.200.2"
            },
            {
                "bcastAddr": "0",
                "ifIndex": "4096",
                "_index": "127.0.0.1",
                "netMask": "255.0.0.0",
                "addr": "127.0.0.1"
            }
          ]
          this.multiTableConfig.total = this.multiPage.length
          this.multiTableConfig.sort = { column: 'bcastAddr', order: 'desc' }
        }

      },
      singleHandleSizeChange(val) {
        this.singleTableConfig.pageSize = val;
        this.singleTableConfig.pageNum = 1;
      },
      singleHandleCurrentChange(val) {
        this.singleTableConfig.pageNum = val
      },
      multiHandleSizeChange(val) {
        this.multiTableConfig.pageSize = val;
        this.multiTableConfig.pageNum = 1;
      },
      multiHandleCurrentChange(val) {
        this.multiTableConfig.pageNum = val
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
    .table-wrapper {
      height: calc(100% - 32px);
      border: 1px solid transparent;
      display: flex;
      flex-direction: column;
      position: relative;
      .table-content {
        flex: 1;
        overflow: auto;
      }
      .pagination {
        height: 41px;
        padding-top: 1px;
        padding: 0px 24px;
        // border-top: 1px solid #3D4355;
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
          background: #3D4355;
        }
      }
    }
  }
</style>