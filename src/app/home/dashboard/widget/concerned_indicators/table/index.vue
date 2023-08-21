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
    <hite-beeper v-if="isBeeper" v-show="false" type="timer" :timeout="settingData.frequency"
      @beep="repaitTable"></hite-beeper>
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
        this.repaitTable().then(() => {
          this.isBeeper = true
        })
      },
      repaitTable() {
        let indicatorParams = null
        if(this.settingData.indicatorType === 'struct') {
          indicatorParams = this.settingData.indicators.map(item => ({
              name: item.name,
          }))
        } else {
          indicatorParams = [
            { name: this.settingData.indicators.name }
          ]
        }
        return widgetService.queryWidgetByName('concerned_indicators', {
          resourceId: this.settingData.resourceId,
          config: this.settingData,
          indicatorType: this.settingData.indicatorType,
          indicatorParams: indicatorParams
        }).then(res => {
          if(res.status == 200) {
            if (this.settingData.indicatorType === 'struct') { // 单实例
              this.singlePage = res.data[0].objectList
              this.singleTableConfig.total = res.data[0].objectList.length
            } else { // 多实例
              this.multiTableConfig.columns = Object.entries(res.data[0].propertyObject).map(item => ({
                name: item[0], 
                label: item[1], 
                width: 100
              }))
              this.multiPage = res.data[0].objectList
              this.multiTableConfig.total = res.data[0].objectList.length
              this.multiTableConfig.sort = { column: this.multiTableConfig.columns[0].name, order: 'desc' }
            }
          } else {
            this.$message.error(res.message);
          }
        })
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