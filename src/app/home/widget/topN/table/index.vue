<template>
  <div class="table-container">
    <div class="wd-table-wrapper">
      <div class="wd-table-content">
        <hite-static-table
          ref="multiTable"
          :value="form"
          :config="tableConfig"
          v-if="showTable"
        >
          <template v-slot:row="data">
            <el-progress v-if="unit === '%'" :text-inside="true" :stroke-width="14" :percentage="data.row.value" status="success"></el-progress>
            <span v-else>{{ data.row.value }}</span>
          </template>
        </hite-static-table>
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
        tableConfig: {
          selectMode: false,
          columns:[
            { name: "name", label: "名称", width:120 },
            { name: "value", label: "值", type:"template", width:120 }
          ],
          tableHeight: undefined,
          stripe: false,
          showIndex: true,
        },
        showTable: true,
        unit: '',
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
        this.form = [
          {
              "resourceId": 2,
              "resource": 2,
              "name": "2",
              "resourceName": "hmp4-2005-192.168.200.5",
              "value": 11848,
              "resourceClass": "hmp4"
          },
          {
              "resourceId": 2,
              "resource": 2,
              "name": "57",
              "resourceName": "hmp4-2005-192.168.200.5",
              "value": 3075,
              "resourceClass": "hmp4"
          },
          {
              "resourceId": 2,
              "resource": 2,
              "name": "58",
              "resourceName": "hmp4-2005-192.168.200.5",
              "value": 2541,
              "resourceClass": "hmp4"
          },
          {
              "resourceId": 2,
              "resource": 2,
              "name": "1",
              "resourceName": "hmp4-2005-192.168.200.5",
              "value": 2183,
              "resourceClass": "hmp4"
          },
          {
              "resourceId": 2,
              "resource": 2,
              "name": "5",
              "resourceName": "hmp4-2005-192.168.200.5",
              "value": 1685,
              "resourceClass": "hmp4"
          }
        ]
        this.unit = 'bps'
        this.showTable = false
        if(this.unit != null && this.unit != '' && this.unit != '%') {
          this.tableConfig.columns[1].label = '值(' + this.unit + ')'
        }
        this.$nextTick(() => {
          this.showTable = true
        })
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
    padding-bottom: 8px;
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
        overflow: auto;
        border: 1px solid var(--static-table-wrapper-border-color);
        ::v-deep .static-table-container .static-table-wrapper{
          border: 0 none;
          &::before, &::after {
            height: 0;
          }
          .el-progress-bar__innerText {
            vertical-align: baseline;
            color: #262626;
          }
        }
      }
    }
  }
</style>