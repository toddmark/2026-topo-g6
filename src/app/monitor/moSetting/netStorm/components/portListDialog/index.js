import PortList from "../portList/index.vue";

export default {
  name: "portListDialog",
  components: { PortList },
  data() {
    return {
      visible: false,
    }
  },
  methods: {
    confirm() { },
    close() { },
    toggleVisible() {
      this.visible = !this.visible;
    }
  }
};
