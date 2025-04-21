<template>
  <div class="container">
    <!-- -->
    <hite-main-table
      ref="table"
      v-model="tableConfig"
      :page="page"
      @load="getTablePage"
    >
    </hite-main-table>
  </div>
</template>

<script>

export default {
  name: 'wlanManageSSID',

  components: {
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
            label: "SSID",
            width: 120,
            // type: "router",
            // router: { name: "timeTaskView", params: "id" },
          },
          {
            name: "ip",
            label: "AC",
            width: 300,
            widthFixed: true,
          },
          {
            name: "cron",
            label: "AP",
            width: 300,
            widthFixed: true,
          },
          {
            name: "status",
            label: "BSSID",
            width: 300,
            widthFixed: true,
          },
        ],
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
  },
};
</script>
<style lang="scss" scoped>
.container {
  padding: 8px;
}
</style>
