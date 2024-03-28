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
            { name: "label", label: "资源类型", width:120, sortable:"auto" },
          ],
          tableHeight: undefined,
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
        return widgetService.queryWidgetByName.call(this, 'resource', {
          resource: this.settingData.resource,
          properties: this.settingData.propertiesArr.join(',')
        }).then(res => {
          if(res.status == 200) {
            this.form = res.data
            this.tableConfig.columns = [
              { name: "label", label: "资源类型", width:120, sortable:"auto" }
            ]
            this.settingData.propertiesArr.forEach(prop => {
              if(prop == 'resource') {
                this.tableConfig.columns.push({ name: "count", label: "资源数量", width:100, sortable:"auto" })
              } else if(prop == 'workingState') {
                this.tableConfig.columns.push({ name: "workingState", label: "在线数量", width:100, sortable:"auto" })
              } else {
                this.tableConfig.columns.push({ name: "alarm", label: "告警数量", width:100, sortable:"auto" })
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
