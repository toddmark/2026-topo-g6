export default {
  name: "SamplingTable",
  props: {
    title: {
      type: String,
      default: "",
    },
    data: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      tableConfig: {
        selectMode: false,
        propHeight: 239,
        columns: [
          {
            name: "samplingTime",
            label: "采集时间",
            type: "Date",
            width: 150,
            sortable: false,
          },
          {
            name: "deviceName",
            label: "设备名称",
            width: 150,
            sortable: false,
          },
          {
            name: "manufacturer",
            label: "设备厂商",
            type: "enum",
            enum: "network_manufacturer",
            width: 100,
            sortable: false,
          },
          {
            name: "center",
            label: "管理中心",
            width: 100,
            sortable: false,
          },
          {
            name: "status",
            label: "状态",
            type: "template",
            width: 80,
            sortable: false,
          },
        ],
      },
    };
  },
  methods: {
    getStatusColor(status) {
      if (status == 1) {
        return "green-status-column";
      } else {
        return "red-status-column";
      }
    },
  },
};
