<template>
  <div class="table-container">
    <!-- <resource-select v-model="settingData.resourceId" :meta="'Resource'" :readonly="true"></resource-select> -->
    <div class="table-wrapper">
      <div class="table-content">
        <hite-static-table
          ref="table"
          :value="page"
          :config="tableConfig"
        >
        </hite-static-table>
      </div>
    </div>
    <hite-beeper v-if="isBeeper" v-show="false" type="timer" :timeout="settingData.frequency"
      @beep="repaitTable"></hite-beeper>
  </div>
</template>
<script>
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
        tableConfig: {
          selectMode: false,
          columns:[
            { name: "vlanId", label: "VlanID", width: 80 },
            { name: "label", label: "Vlan名称", width: 100 },
            { name: "unTaggedPort", label: "UnTagged端口", width: 100 },
            { name: "status", label: "当前状态", width: 80 },
            { name: "createTime", label: "创建时间", type: 'Date', width: 100 },
            { name: "portLabel", label: "端口名称", width: 80, sortable: false }
          ],
          sort: { column: 'value', order: 'desc' },
          stripe: false,
          pageNum: 1,
          pageSize: 10000,
        },
        page: [],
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
        // return widgetService.queryWidgetByName('vlan', {
        //   resourceId: this.settingData.resourceId,
        //   config: this.settingData,
        // }).then(res => {
        //   if(res.status == 200) {
        //     this.page = res.data
        //   } else {
        //     this.$message.error(res.message);
        //   }
        // })
        this.page = [{
          id: 1,
          vlanId: 100,
          label: 'Vlan1',
          unTaggedPort: 80,
          status: '正常',
          createTime: 1693976870848,
          portLabel: 'Gi0/0/1'          
        }, {
          id: 2,
          vlanId: 100,
          label: 'Vlan1',
          unTaggedPort: 80,
          status: '正常',
          createTime: 1693976870848,
          portLabel: 'Gi0/0/2'          
        }, {
          id: 3,
          vlanId: 100,
          label: 'Vlan1',
          unTaggedPort: 80,
          status: '正常',
          createTime: 1693976870848,
          portLabel: 'Gi0/0/3'          
        }, {
          id: 4,
          vlanId: 100,
          label: 'Vlan1',
          unTaggedPort: 80,
          status: '正常',
          createTime: 1693976870848,
          portLabel: 'Gi0/0/4'          
        }, {
          id: 5,
          vlanId: 100,
          label: 'Vlan1',
          unTaggedPort: 80,
          status: '正常',
          createTime: 1693976870848,
          portLabel: 'Gi0/0/5'          
        }, {
          id: 6,
          vlanId: 200,
          label: 'Vlan2',
          unTaggedPort: 80,
          status: '正常',
          createTime: 1693976870848,
          portLabel: 'Gi0/0/6'          
        }, {
          id: 7,
          vlanId: 200,
          label: 'Vlan2',
          unTaggedPort: 80,
          status: '正常',
          createTime: 1693976870848,
          portLabel: 'Gi0/0/7'          
        }, {
          id: 8,
          vlanId: 200,
          label: 'Vlan2',
          unTaggedPort: 80,
          status: '正常',
          createTime: 1693976870848,
          portLabel: 'Gi0/0/8'          
        }, {
          id: 9,
          vlanId: 200,
          label: 'Vlan2',
          unTaggedPort: 80,
          status: '正常',
          createTime: 1693976870848,
          portLabel: 'Gi0/0/9'          
        }, {
          id: 10,
          vlanId: 200,
          label: 'Vlan2',
          unTaggedPort: 80,
          status: '正常',
          createTime: 1693976870848,
          portLabel: 'Gi0/0/10'          
        }, {
          id: 11,
          vlanId: 200,
          label: 'Vlan2',
          unTaggedPort: 80,
          status: '正常',
          createTime: 1693976870848,
          portLabel: 'Gi0/0/11'          
        }]
        const vlanIdCount = {}
        this.page.forEach((p, index) => {
          if(!vlanIdCount.hasOwnProperty(p.vlanId)) {
            vlanIdCount[p.vlanId] = { count: 1, index}
          } else {
            vlanIdCount[p.vlanId].count++
          }
        })
        const tableRowSpan = []
        this.page.forEach((p, index) => {
          if(vlanIdCount[p.vlanId].index === index) {
            tableRowSpan.push({
              rowIndex: index,
              rowspan: vlanIdCount[p.vlanId].count,
              colspan: 1
            })
          } else {
            tableRowSpan.push({
              rowIndex: index,
              rowspan: 0,
              colspan: 0
            })
          }
        })
        this.tableConfig.spanMethod = ({ rowIndex, columnIndex }) => {
          if (columnIndex === 0 || columnIndex === 1 || columnIndex === 2 || columnIndex === 3 || columnIndex === 4) {
            return {
              rowspan: tableRowSpan[rowIndex].rowspan,
              colspan: tableRowSpan[rowIndex].colspan
            }
          }
        }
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
    background: var(--dashboard-chart-bg);
    display: flex;
    flex-direction: column;
    .table-wrapper {
      height: 100%;
      border: 1px solid transparent;
      display: flex;
      flex-direction: column;
      position: relative;
      .table-content {
        flex: 1;
        overflow: auto;
      }
    }
  }
</style>