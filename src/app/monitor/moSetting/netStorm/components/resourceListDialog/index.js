import ResourceList from "../resourceList/index.vue";

export default {
  name: "ResourceListDialog",
  components: { ResourceList },
  data() {
    return {
      visible: false,
    };
  },
  methods: {
    confirm() {
      this.close();
    },
    close() {
      this.visible = false;
    },
    toggleVisible() {
      this.visible = !this.visible;
    },
  },
};
