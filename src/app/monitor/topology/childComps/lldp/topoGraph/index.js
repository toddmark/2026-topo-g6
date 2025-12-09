import TopoToolbar from "./toolbar/index.vue";
import TopoDrawer from "./topoDrawer.vue";
import TopoCanvas from "./canvas/index.vue";

export default {
  name: "TopoGraph",
  props: {
  },
  inject: {
    graph: { default: null },
    topologyId: { default: '' }
  },
  components: {
    TopoToolbar,
    TopoDrawer,
    TopoCanvas
  },
  data() {
    return {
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
    getLldpGraph() {
      // 通过ref获取TopoCanvas组件中的lldpGraph对象
      // 确保每次都返回最新的实例，避免dialog重新打开后使用已销毁的实例
      return this.$refs?.topoCanvas?.lldpGraph;
    },
  },
};
