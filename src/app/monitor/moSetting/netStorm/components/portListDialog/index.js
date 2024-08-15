import PortList from "../portList/index.vue";

export default {
  name: "portListDialog",
  components: { PortList },
  data() {
    return {
      visible: false,
      list: [],
      resourceId: null,
    };
  },
  methods: {
    confirm() {
      this.toggleVisible();
    },
    close() {
      this.toggleVisible();
    },
    toggleVisible(data) {
      this.visible = !this.visible;
      if (this.visible && data) {
        this.list = data.list;
        this.resourceId = data.resourceId;
      }
    },
  },
};
