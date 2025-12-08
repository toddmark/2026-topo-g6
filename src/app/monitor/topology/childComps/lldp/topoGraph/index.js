import TopoToolbar from "./toolbar/index.vue";
import TopoDrawer from "./topoDrawer.vue";
import TopoCanvas from "./canvas/index.vue";

export default {
  name: "TopoGraph",
  components: {
    TopoToolbar,
    TopoDrawer,
    TopoCanvas
  },
  inject: {
    graph: { default: null }
  },
  props: {
  },
  data() {
    return {
      isFullScreen: false,
      drawerExpanded: false,
      dialogVisible: false,
      deviceList: [
        // 示例数据
        { name: "交换机1", ip: "192.168.1.1", type: "核心交换机" },
        { name: "交换机2", ip: "192.168.1.2", type: "接入交换机" },
        { name: "路由器1", ip: "192.168.1.3", type: "边界路由器" },
      ],
      connectionList: [
        // 示例数据
        {
          source: "交换机1",
          target: "交换机2",
          port: "GE1/0/1 - GE1/0/1",
          status: "正常",
        },
        {
          source: "交换机2",
          target: "路由器1",
          port: "GE1/0/2 - GE1/0/1",
          status: "正常",
        },
      ],
    };
  },
  methods: {
    toggleDrawer() {
      this.drawerExpanded = !this.drawerExpanded;
    },
    viewDeviceDetail(device) {
      // 查看设备详情
      console.log("查看设备详情:", device);
    },
  },
};
