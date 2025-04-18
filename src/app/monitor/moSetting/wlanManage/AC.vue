<template>
  <div class="container">
    <button @click="xiangqing">test</button>
    <!-- -->
    <hite-main-table
      ref="table"
      v-model="tableConfig"
      :page="page"
      @load="getTablePage"
    >
    </hite-main-table>
    <ResourcePerformanceView
      ref="resourcePerformanceView"
    />
  </div>
</template>

<script>
import ResourcePerformanceView from '../../topology/childComps/ResourcePerformanceView.vue';

export default {
  name: "wlanManageAC",

  components: {
    ResourcePerformanceView,
  },
  data() {
    return {
      tableConfig: {
        selectMode: "multi",
        refresh: {
          topics: "task_plan",
        },
        cellStyleFun: ({ row, column, rowIndex, columnIndex }) => {
          if (column.property == "status") {
            if (row.status == "0") {
              return { color: "#67C8FF" };
            } else if (row.status == "1") {
              return { color: "#FFF84F" };
            } else if (row.status == "2") {
              return { color: "#59E443" };
            } else if (row.status == "3") {
              return { color: "#E46043" };
            }
          } else if (column.property == "enable") {
            if (row.enable == "1") {
              return { color: "#59E443" };
            } else {
              return { color: "#E46043" };
            }
          }
        },
        columns: [
          {
            name: "label",
            label: "名称",
            width: 120,
            // type: "router",
            // router: { name: "timeTaskView", params: "id" },
          },
          {
            name: "ip",
            label: "IP地址",
            width: 200,
          },
          {
            name: "cron",
            label: "型号",
            width: 150,
            widthFixed: true,
          },
          {
            name: "status",
            label: "AP认证方式",
            width: 150,
            widthFixed: true,
          },
          {
            name: "executeTimes",
            label: "AP",
            width: 140,
          },
          {
            name: "executeTime",
            label: "管理状态",
            width: 180,
          },
          {
            name: "executeStatus",
            label: "运行状态",
            width: 150,
          },
        ],
        operation: {
          width: 150,
          actions: [
            {
              name: "gen",
              label: "执行",
              icon: "gen-report",
              permission: "sso:timeTask:exec",
              act: this.execTaskPlan,
            },
            {
              name: "recordList",
              label: "执行记录",
              icon: "&#xe6cf;",
              permission: "sso:timeTaskRecord:view",
              act: this.checkRecord,
            },
          ],
        },
      },
      page: [],
    };
  },

  mounted() {},

  methods: {
    getTablePage(config) {
      // timeTaskService.getPlanPage(config).then((res) => {
      //   if (res.status) {
      //     this.page = res.data.rows.map((item) => ({
      //       ...item,
      //       status: item.status.toString(),
      //     }));
      //     this.tableConfig.total = res.data.total;
      //   }
      // });
    },
    xiangqing() {
      // this.openResourcePerformanceDialog('hiscom', 1390, 'performance')
      this.openResourcePerformanceDialog('hiscom', 1390, 'resource')
    },
    openResourcePerformanceDialog(resourceClass, resourceId, type) {
      this.$refs.resourcePerformanceView.openDialog(
        resourceClass,
        resourceId,
        type
      );
    },
  },
};
</script>
<style lang="scss" scoped>
.container {
  padding: 8px;
}
</style>
