<template>
  <div>
    <hite-static-table :config="tableConfig" :value="tableData">
      <template v-slot:row="data">
        <template v-if="data.column.name == 'ipStatus'">
          <div
            :class="data.row.ipStatus === '1' ? 'green-column' : 'red-column'"
          >
            <hite-enum
              :value="data.row.ipStatus"
              enum="ip_monitor_status"
            ></hite-enum>
          </div>
        </template>
      </template>
    </hite-static-table>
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
    // const mock = [
    //   {
    //     createdTime: 1708332507000,
    //     id: 27285,
    //     ip: "192.168.200.2",
    //     ipStatus: "1",
    //     linkIp: "192.168.200.17",
    //     linkPort: "Ethernet Port 4-2",
    //     linkPortIndex: "26u",
    //     linkVlan: "0",
    //     mac: "00:22:6f:28:d7:eo",
    //     metaClass: "",
    //     resourceId: null,
    //     resourceLabel: "",
    //     updatedTime: 1708332507000,
    //     whitelisted: true,
    //   },
    // ];
    // this.tableData = mock;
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
            name: "linkVLAN",
            label: "接入VLAN",
            width: 100,
            sortable: false,
          },
          {
            name: "updatedTime",
            label: "更新时间",
            type: Date,
            width: 100,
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
      widgetService.queryWidgetByName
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
  },
};
</script>

<style lang="scss" scoped>
</style>
