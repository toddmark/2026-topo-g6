<template>
  <div class="table-container">
    <div class="wd-table-wrapper">
      <div class="wd-table-content" ref="wd-table-content">
        <hite-static-table :config="tableConfig" :value="tableData">
          <template v-slot:row="data">
            <template v-if="data.column.name == 'ipStatus'">
              <div
                :class="getOnlineStatusClassName(data.row.ipStatus)"
              >
                <hite-enum
                  :value="data.row.ipStatus"
                  enum="ip_monitor_status"
                ></hite-enum>
              </div>
            </template>
          </template>
        </hite-static-table>
      </div>
    </div>
    <hite-beeper v-if="isBeeper && this.settingData.frequency != -1" type="timer" :timeout="settingData.frequency" @beep="repaintTable"></hite-beeper>
    <err-notice ref="errNotice"></err-notice>
  </div>
</template>

<script>
import widgetService from "@/api/home/widget/widgetService.js";
import errNotice from "@/app/home/components/err-notice/index.vue";

export default {
  name: "HportalSubordinateTable",

  props: {
    settingData: {
      type: Object,
    },
  },

  components: {
    errNotice,
  },

  created() {
    this.resourceId = this.settingData.resourceId;
  },

  data() {
    return {
      isBeeper: false,
      tableData: [],
      tableConfig: {
        selectMode: false,
        tableHeight: undefined,
        columns: [
          {
            name: "ip",
            label: "IP地址", width: 150, type:"IP", widthFixed: true
          },
          {
            name: "mac",
            label: "MAC地址",
            width: 156,
            widthFixed: true,
          },
          {
            name: "ipStatus",
            label: "在线状态",
            width: 90,
            type: "template",
            sortable: false,
            widthFixed: true,
          },
          {
            name: "linkPort",
            label: "接入端口",
            sortable: false,
            width: 150,
          },
          {
            name: "linkVlan",
            label: "接入VLAN",
            width: 100,
            sortable: false,
          },
          {
            name: "updatedTime",
            label: "更新时间",
            type: Date,
            width: 180,
            widthFixed: true,
          },
        ],
      },
    };
  },

  mounted() {
    this.init();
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
      return widgetService.queryWidgetByName
        .call(this, "subordinate_device", {
          resourceId: this.settingData.resourceId,
        })
        .then((res) => {
          if (res.status == 200) {
            this.tableData = res.data;
          } else {
            this.$refs.errNotice.open(res.message);
          }
        });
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
};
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
    position: relative;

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
