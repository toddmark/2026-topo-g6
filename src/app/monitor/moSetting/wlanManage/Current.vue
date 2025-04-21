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
  name: 'wlanManageCurrent',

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
            label: "用户名",
            width: 200,
            widthFixed: true,
            // type: "router",
            // router: { name: "timeTaskView", params: "id" },
          },
          {
            name: "ip",
            label: "IP地址",
            width: 200,
            widthFixed: true,
          },
          {
            name: "cron",
            label: "Mac地址",
            width: 200,
            widthFixed: true,
          },
          {
            name: "status",
            label: "状态",
            width: 150,
            widthFixed: true,
          },
          {
            name: "ap",
            label: "AP",
            width: 150,
            widthFixed: true,
          },
          {
            name: "port",
            label: "接入端口",
            width: 150,
            widthFixed: true,
          },
          {
            name: "vlan",
            label: "VLAN",
            width: 150,
            widthFixed: true,
          },
          {
            name: "time",
            label: "在线时长",
            width: 150,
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
