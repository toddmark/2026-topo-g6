<template>
  <div class="table-container">
    <resource-picker v-model="settingData.resourceId" :meta="'Resource'" :readonly="true"></resource-picker>
    <div class="wd-table-wrapper">
      <div class="wd-table-content">
        <hite-static-table
          ref="multiTable"
          :value="settingData.isPage? pageCopy.slice((tableConfig.pageNum - 1) * tableConfig.pageSize, tableConfig.pageNum * tableConfig.pageSize): pageCopy"
          :config="tableConfig"
          @sortChange="sortChange"
        >
        </hite-static-table>
      </div>
      <div class="pagination" v-if="settingData.isPage">
        <el-pagination
          @size-change="multiHandleSizeChange"
          @current-change="multiHandleCurrentChange"
          :current-page.sync="tableConfig.pageNum"
          :page-sizes="[15, 30, 50, 100]"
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
   import widgetService from '@/api/home/widget/widgetService.js';
   import resourcePicker from "@/app/components/resource/picker/index.vue";

   export default {
    name: 'tableChart',
    components: {
      resourcePicker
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
          columns:[],
          tableHeight: undefined,
          sort: {},
          showIndex: true,
          pageNum: 1,
          pageSize: this.settingData.defaultPageSize != null && this.settingData.defaultPageSize != ''? this.settingData.defaultPageSize: 10,
        },
        page: [],
        pageCopy: [],
        metricsItems: [],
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
          this.tableConfig.tableHeight = tableHeight
        })
      },
      repaitTable() {
        this.tableConfig.columns = [
          {
            name: 'ifAdminStatus',
            label: '管理状态',
            width: 100,
            type: 'enum',
            enum: 'port_admin_status'
          },
          {
            name: 'ifSpeed',
            label: '端口速率',
            width: 100,
            type: 'String'
          },
          {
            name: 'ifOperStatus',
            label: '运行状态',
            width: 100,
            type: 'enum',
            enum: 'port_status'
          },
        ]
        this.page = [
            {
                "ifAdminStatus": 1,
                "ifIndex": 21,
                "_index": "21",
                "ifType": 6,
                "ifSpeed": "1000bps",
                "ifOperStatus": 2,
                "ifDescr": "ge1/21"
            },
            {
                "ifAdminStatus": 1,
                "ifIndex": 20,
                "_index": "20",
                "ifType": 6,
                "ifSpeed": "1000bps",
                "ifOperStatus": 2,
                "ifDescr": "ge1/20"
            },
            {
                "ifAdminStatus": 1,
                "ifIndex": 9,
                "_index": "9",
                "ifType": 6,
                "ifSpeed": "1000bps",
                "ifOperStatus": 2,
                "ifDescr": "ge1/9"
            },
            {
                "ifAdminStatus": 1,
                "ifIndex": 8,
                "_index": "8",
                "ifType": 6,
                "ifSpeed": "1000bps",
                "ifOperStatus": 2,
                "ifDescr": "ge1/8"
            },
            {
                "ifAdminStatus": 1,
                "ifIndex": 7,
                "_index": "7",
                "ifType": 6,
                "ifSpeed": "1000bps",
                "ifOperStatus": 2,
                "ifDescr": "ge1/7"
            },
            {
                "ifAdminStatus": 1,
                "ifIndex": 6,
                "_index": "6",
                "ifType": 6,
                "ifSpeed": "1000bps",
                "ifOperStatus": 2,
                "ifDescr": "ge1/6"
            },
            {
                "ifAdminStatus": 1,
                "ifIndex": 5,
                "_index": "5",
                "ifType": 6,
                "ifSpeed": "1000bps",
                "ifOperStatus": 2,
                "ifDescr": "ge1/5"
            },
            {
                "ifAdminStatus": 1,
                "ifIndex": 4,
                "_index": "4",
                "ifType": 6,
                "ifSpeed": "1000bps",
                "ifOperStatus": 2,
                "ifDescr": "ge1/4"
            },
            {
                "ifAdminStatus": 1,
                "ifIndex": 3,
                "_index": "3",
                "ifType": 6,
                "ifSpeed": "1000bps",
                "ifOperStatus": 2,
                "ifDescr": "ge1/3"
            },
            {
                "ifAdminStatus": 1,
                "ifIndex": 2,
                "_index": "2",
                "ifType": 6,
                "ifSpeed": "1000bps",
                "ifOperStatus": 1,
                "ifDescr": "ge1/2"
            },
            {
                "ifAdminStatus": 1,
                "ifIndex": 1,
                "_index": "1",
                "ifType": 6,
                "ifSpeed": "1000bps",
                "ifOperStatus": 2,
                "ifDescr": "ge1/1"
            },
            {
                "ifAdminStatus": 1,
                "ifIndex": 19,
                "_index": "19",
                "ifType": 6,
                "ifSpeed": "1000bps",
                "ifOperStatus": 2,
                "ifDescr": "ge1/19"
            },
            {
                "ifAdminStatus": 1,
                "ifIndex": 18,
                "_index": "18",
                "ifType": 6,
                "ifSpeed": "1000bps",
                "ifOperStatus": 2,
                "ifDescr": "ge1/18"
            },
            {
                "ifAdminStatus": 1,
                "ifIndex": 17,
                "_index": "17",
                "ifType": 6,
                "ifSpeed": "1000bps",
                "ifOperStatus": 2,
                "ifDescr": "ge1/17"
            },
            {
                "ifAdminStatus": 1,
                "ifIndex": 16,
                "_index": "16",
                "ifType": 6,
                "ifSpeed": "1000bps",
                "ifOperStatus": 2,
                "ifDescr": "ge1/16"
            },
            {
                "ifAdminStatus": 1,
                "ifIndex": 15,
                "_index": "15",
                "ifType": 6,
                "ifSpeed": "1000bps",
                "ifOperStatus": 2,
                "ifDescr": "ge1/15"
            },
            {
                "ifAdminStatus": 1,
                "ifIndex": 14,
                "_index": "14",
                "ifType": 6,
                "ifSpeed": "1000bps",
                "ifOperStatus": 2,
                "ifDescr": "ge1/14"
            },
            {
                "ifAdminStatus": 1,
                "ifIndex": 58,
                "_index": "58",
                "ifType": 161,
                "ifOperStatus": 1,
                "ifDescr": "Link Aggregate"
            },
            {
                "ifAdminStatus": 1,
                "ifIndex": 13,
                "_index": "13",
                "ifType": 6,
                "ifSpeed": "1000bps",
                "ifOperStatus": 2,
                "ifDescr": "ge1/13"
            },
            {
                "ifAdminStatus": 1,
                "ifIndex": 57,
                "_index": "57",
                "ifType": 1,
                "ifSpeed": "0bps",
                "ifOperStatus": 1,
                "ifDescr": "CPU Interface for Module: 4 Port: 1"
            },
            {
                "ifAdminStatus": 1,
                "ifIndex": 12,
                "_index": "12",
                "ifType": 6,
                "ifSpeed": "1000bps",
                "ifOperStatus": 2,
                "ifDescr": "ge1/12"
            },
            {
                "ifAdminStatus": 1,
                "ifIndex": 11,
                "_index": "11",
                "ifType": 6,
                "ifSpeed": "1000bps",
                "ifOperStatus": 2,
                "ifDescr": "ge1/11"
            },
            {
                "ifAdminStatus": 1,
                "ifIndex": 10,
                "_index": "10",
                "ifType": 6,
                "ifSpeed": "1000bps",
                "ifOperStatus": 2,
                "ifDescr": "ge1/10"
            },
            {
                "ifAdminStatus": 1,
                "ifIndex": 28,
                "_index": "28",
                "ifType": 6,
                "ifSpeed": "1410bps",
                "ifOperStatus": 1,
                "ifDescr": "xe1/28"
            },
            {
                "ifAdminStatus": 1,
                "ifIndex": 27,
                "_index": "27",
                "ifType": 6,
                "ifSpeed": "1410bps",
                "ifOperStatus": 2,
                "ifDescr": "xe1/27"
            },
            {
                "ifAdminStatus": 1,
                "ifIndex": 26,
                "_index": "26",
                "ifType": 6,
                "ifSpeed": "1410bps",
                "ifOperStatus": 2,
                "ifDescr": "xe1/26"
            },
            {
                "ifAdminStatus": 1,
                "ifIndex": 25,
                "_index": "25",
                "ifType": 6,
                "ifSpeed": "1410bps",
                "ifOperStatus": 2,
                "ifDescr": "xe1/25"
            },
            {
                "ifAdminStatus": 1,
                "ifIndex": 4098,
                "_index": "4098",
                "ifType": 136,
                "ifSpeed": "0bps",
                "ifOperStatus": 1,
                "ifDescr": "vlanif1"
            },
            {
                "ifAdminStatus": 1,
                "ifIndex": 24,
                "_index": "24",
                "ifType": 6,
                "ifSpeed": "1000bps",
                "ifOperStatus": 2,
                "ifDescr": "ge1/24"
            },
            {
                "ifAdminStatus": 1,
                "ifIndex": 23,
                "_index": "23",
                "ifType": 6,
                "ifSpeed": "1000bps",
                "ifOperStatus": 2,
                "ifDescr": "ge1/23"
            },
            {
                "ifAdminStatus": 1,
                "ifIndex": 22,
                "_index": "22",
                "ifType": 6,
                "ifSpeed": "1000bps",
                "ifOperStatus": 2,
                "ifDescr": "ge1/22"
            }
        ]
        this.pageCopy = JSON.parse(JSON.stringify(this.page))
        this.tableConfig.total = this.page.length
        // this.tableConfig.sort = { column: 'ifAdminStatus', order: 'desc' }
        // this.orderColName = 'ifAdminStatus'
        // this.orderRank = 'desc'
        // this.orderPage(this.orderColName, this.orderRank)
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
      height: calc(100% - 32px);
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
    }
  }
</style>