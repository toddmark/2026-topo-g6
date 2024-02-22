<template>
  <hite-static-table :config="tableConfig" :value="tableData">
    <template v-slot:row="data">
      <template v-if="data.column.name == 'ipStatus'">
        <div :class="data.row.ipStatus === '1' ? 'green-column' : 'red-column'">
          <hite-enum
            :value="data.row.ipStatus"
            enum="ip_monitor_status"
          ></hite-enum>
        </div>
      </template>
    </template>
  </hite-static-table>
</template>

<script>
export default {
  name: "HportalSubordinateTable",

  props: {
    settingData: {
      type: Object,
    },
  },

  created() {
    this.resourceId = this.settingData.resourceId;
    const mock = [
      {
        createdTime: 1708332507000,
        id: 27285,
        ip: "192.168.200.2",
        ipStatus: "1",
        linkIp: "192.168.200.17",
        linkPort: "Ethernet Port 4-2",
        linkPortIndex: "26u",
        linkVlan: "0",
        mac: "00:22:6f:28:d7:eo",
        metaClass: "",
        resourceId: null,
        resourceLabel: "",
        updatedTime: 1708332507000,
        whitelisted: true,
      },
    ];
    this.tableData = mock;
  },

  data() {
    return {
      tableData: [],
      tableConfig: {
        selectMode: false,
        columns: [
          {
            name: "ip",
            label: "IP地址",
            width: 140,
            widthFixed: true,
            sortable: "auto",
          },
          {
            name: "mac",
            label: "MAC地址",
            width: 140,
            widthFixed: true,
            sortable: "auto",
          },
          {
            name: "ipStatus",
            label: "在线状态",
            width: 100,
            type: "template",
            sortable: false,
          },
          {
            name: "linkPort",
            label: "接入端口",
            sortable: false,
          },
          {
            name: "linkVlan",
            label: "接入端口",
            width: 100,
            sortable: false,
          },
          {
            name: "createdTime",
            label: "更新时间",
            type: Date,
            width: 100,
          },
        ],
      },
    };
  },

  mounted() {
    console.log("ssss");
  },

  methods: {},
};
</script>

<style lang="scss" scoped>
</style>
