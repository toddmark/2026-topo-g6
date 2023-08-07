<template>
  <div class="table-container">
    <hite-main-table ref="singleTable" v-model="singleTableConfig" :page="singlePage" :searchBar="false" @load="getFocusIndicatorList" v-if="settingData.indicatorType === 'struct'">
    </hite-main-table>
    <hite-main-table ref="multiTable" v-model="multiTableConfig" :page="multiPage" :searchBar="false" @load="getFocusIndicatorList" v-else>
    </hite-main-table>
    <hite-beeper v-if="isBeeper" v-show="false" type="timer" :timeout="this.settingData.frequency"
      @beep="repaitTable"></hite-beeper>
  </div>
</template>
<script>
   import * as echarts from 'echarts';
   import widgetService from '@/api/home/widget/widgetService.js';

   export default {
    name: 'tableChart',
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
            { name: "name", label: "资源名称", width: 100, isRequired: true, sortable: false },
            { name: "label", label: "指标名称", width: 100, sortable: false },
            { name: "label", label: "指标项名称", width: 100, sortable: false },
            { name: "description", label: "值", width: 100, sortable: false }
          ],
          tableHeight: undefined,
          stripe: false
        },
        multiTableConfig: {
          selectMode: false,
          columns:[],
          tableHeight: undefined,
          stripe: false
        },
        singlePage: [],
        multiPage: []
      }
    },
    mounted() {
      this.init()
    },
    methods: {
      init() {
        if (this.settingData.indicatorType === 'struct') { // 单实例
          for(let i=0; i<16; i++) {
            this.singlePage.push({
              "createdBy": "yutu",
              "createdTime": 1689581516000,
              "dataType": "string",
              "description": "",
              "eval": "",
              "flag": "1",
              "id": 13,
              "isConfig": true,
              "isCounter": false,
              "isKey": false,
              "isPerformance": true,
              "label": "das",
              "name": "das",
              "rawType": "",
              "unit": "",
              "updatedBy": "yutu"
            })
          }
          this.singleTableConfig.total = 16;
        } else { // 多实例
          this.multiTableConfig.columns = [
            { name: "col1", label: "端口名称", width: 100}, 
            { name: "col2", label: "端口速率", width: 100}, 
            { name: "col3", label: "接收字节数", width: 100}, 
            { name: "col4", label: "接收单播报文数", width: 100}, 
            { name: "col5", label: "接收非单播报文数", width: 100}, 
            { name: "col6", label: "接收后丢弃报文数", width: 100},

          ]
          for(let i=0; i<16; i++) {
            this.multiPage.push({
              "col1": "Gi1/0/1",
              "col2": "12b/s",
              "col3": "23b/s",
              "col4": "23b/s",
              "col5": "23b/s",
              "col6": "23b/s",
            })
          }
          this.multiTableConfig.total = 16;
        }
        this.isBeeper = true
      },
      getFocusIndicatorList() {

      },
      repaitTable() {

      }
    },
  }
</script>
<style lang="scss" scoped>
  .table-container {
    width: 100%;
    height: 100%;
    margin: 0 auto;
    background: #2C303B;
  }
</style>