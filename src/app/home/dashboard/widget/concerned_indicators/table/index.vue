<template>
  <div class="table-container">
    <resource-select v-model="this.settingData.resourceId" :meta="'Resource'" :readonly="true"></resource-select>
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
            { name: "indicatorLabel", label: "指标名称", width: 100, sortable: false },
            { name: "indicatorItemLabel", label: "指标项名称", width: 100, sortable: false },
            { name: "value", label: "值", width: 100, sortable: false }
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
        multiPage: [],
      }
    },
    mounted() {
      this.init()
    },
    methods: {
      init() {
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
        widgetService.queryWidgetByName('concerned_indicators', {
          resourceId: this.settingData.resourceId,
          config: this.settingData,
          indicatorType: this.settingData.indicatorType,
          indicatorParams: indicatorParams
        }).then(res => {
          if(res.status == 200) {
            if (this.settingData.indicatorType === 'struct') { // 单实例
              this.singlePage = res.data[0].objectList
              this.singleTableConfig.total = res.data.length
            } else { // 多实例
              this.multiTableConfig.columns = Object.entries(res.data[0].propertyObject).map(item => ({
                name: item[0], 
                label: item[1], 
                width: 100
              }))
              this.multiPage = res.data[0].objectList
              this.multiTableConfig.total = res.data.length
            }
            this.isBeeper = true
          } else {
            this.$message.error(res.message);
          }
        })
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