<template>
  <div class="table-container">
    <resource-select v-model="settingData.resourceId" :meta="'Resource'" :readonly="true"></resource-select>
    <div class="wd-table-wrapper">
      <div class="wd-table-content">
        <hite-static-table
          ref="multiTable"
          :value="settingData.isPage? multiPage.slice((multiTableConfig.pageNum - 1) * multiTableConfig.pageSize, multiTableConfig.pageNum * multiTableConfig.pageSize): multiPage"
          :config="multiTableConfig"
        >
        </hite-static-table>
      </div>
      <div class="pagination" v-if="settingData.isPage">
        <el-pagination
          @size-change="multiHandleSizeChange"
          @current-change="multiHandleCurrentChange"
          :current-page.sync="multiTableConfig.pageNum"
          :page-sizes="[10, 20, 50, 100]"
          :page-size="multiTableConfig.pageSize"
          layout="total, sizes, prev, pager, next, jumper"
          :total="multiTableConfig.total"
          popper-class="select_bottom"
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
        multiTableConfig: {
          selectMode: false,
          columns:[],
          tableHeight: undefined,
          sort: {},
          stripe: false,
          showIndex: true,
          pageNum: 1,
          pageSize: 10,
        },
        multiPage: [],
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
          this.multiTableConfig.tableHeight = tableHeight
        })
      },
      repaitTable() {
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