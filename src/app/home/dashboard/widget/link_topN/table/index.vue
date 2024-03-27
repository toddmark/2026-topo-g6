<template>
  <div class="table-container">
    <div class="wd-table-wrapper">
      <div class="wd-table-content" ref="wd-table-content">
        <hite-static-table
          ref="multiTable"
          :value="form"
          :config="tableConfig"
          v-if="showTable"
        >
          <template v-slot:row="data">
            <span v-if="data.column.name == 'bandWidth'">{{ parseInt(data.row.bandWidth * 100 / 1000000) / 100  }}</span>
          </template>
        </hite-static-table>
      </div>
    </div>
    <hite-beeper v-if="isBeeper && this.settingData.frequency != -1" type="timer" :timeout="settingData.frequency" @beep="repaintTable"></hite-beeper>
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
        tableConfig: {
          selectMode: false,
          columns:[
          ],
          tableHeight: undefined,
          showIndex: true,
        },
        tableConfigColumns: [
          { name: "linkLabel", label: "链路名称", width:180, sortable:'auto' },
          { name: "leftResourceLabel", label: "起始设备", width:150, sortable:'auto' },
          { name: "leftPortName", label: "起始端口", width:100, sortable:'auto' },
          { name: "rightResourceLabel", label: "终点设备", width:150, sortable:'auto' },
          { name: "rightPortName", label: "终点端口", width:100, sortable:'auto' },
          { name: "bandWidth", label: "带宽(M)", type:"template", width:120, sortable:'auto' },
        ],
        showTable: true,
      }
    },
    created() {
      this.tableConfig.columns = JSON.parse(JSON.stringify(this.tableConfigColumns))
      this.settingData.showItemsArray.forEach(item => {
        this.tableConfig.columns.push({
          name: item.name,
          label: item.label + (item.unit != null && item.unit != ''? '(' + item.unit + ')': ''),
          width: 120,
          sortable: 'auto',
          type: item.dict != null && item.dict !== ''? 'enum': 'text',
          enum: item.dict != null && item.dict !== ''? item.dict: undefined
        })
      })
    },
    mounted() {
      this.init()
    },
    methods: {
      init() {
        this.repaintTable().then(() => {
          this.isBeeper = true
          this.$nextTick(() => {
            if(this.$refs['wd-table-content']) {
              const tableHeight = this.$refs['wd-table-content'].clientHeight
              this.tableConfig.tableHeight = tableHeight
            }
          })
        })
      },
      repaintTable() {
        return widgetService.queryWidgetByName.call(this, 'link_topN', {
          resourceClass: this.settingData.resourceClass,
          resourceIds: this.settingData.resourceIds,
          config: this.settingData,
          linkIds: this.settingData.linkIds,
          showItems: this.settingData.showItems,
          topN: this.settingData.topN,
          orderItem: this.settingData.orderItem,
          orderType: this.settingData.orderType,
        }).then(res => {
          if(res.status == 200) {
            this.tableConfig.columns = JSON.parse(JSON.stringify(this.tableConfigColumns))
            this.form = res.data[0].linkData != null? res.data[0].linkData: []
            if(res.data[0].extraColumn != null && res.data[0].extraColumn.length > 0) {
              res.data[0].extraColumn.forEach(p => {
                this.tableConfig.columns.push({
                  name: p.name,
                  label: p.label + (p.unit != null && p.unit != ''? '(' + p.unit + ')': ''),
                  width: 120,
                  sortable: 'auto',
                  type: p.dataType != null && p.dataType == 'enum'? 'enum': 'text',
                  enum: p.dict != null && p.dict !== ''? p.dict: undefined
                })
              })
            }
            this.form.forEach(item => {
              if(item.extraList != null && item.extraList.length > 0) {
                item.extraList.forEach(e => {
                  item[e.name] = e.value
                  // this.$set(item, e.name, e.value)
                })
              }
            })
            this.showTable = false
            this.$nextTick(() => {
              this.showTable = true
            })
          } else {
            this.$refs.errNotice.open(res.message)
          }
        })
      },
      refreshSize() {
        this.$nextTick(() => {
          if(this.$refs['wd-table-content']) {
            const tableHeight = this.$refs['wd-table-content'].clientHeight
            this.tableConfig.tableHeight = tableHeight
          }
        })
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
        overflow: hidden;
        border: 1px solid var(--static-table-wrapper-border-color);
        ::v-deep .static-table-container {
          margin-right: -1px;
          .static-table-wrapper{
            border: 0 none;
            &::before, &::after {
              height: 0;
            }
          }
        }
      }
    }
  }
</style>
