import ResourceList from "@/app/components/resource/list/index.vue";

export default {
  name: "AddResourceDialog",
  components: { ResourceList },
  model: {
    prop: "value",
    event: "change",
  },
  props: {
    value: {
      type: Boolean,
      default: false,
    },
    selected: {
      type: Array,
      default: () => [],
    },
  },
  computed: {
    visible: {
      get() {
        return this.value;
      },
      set(val) {
        this.$emit("change", val);
      },
    },
  },
  data() {
    return {
      loading: false,
      selection: [],
    };
  },
  methods: {
    close() {
      this.visible = false;
    },
    confirm() {
      const selection = this.selection.map((item) => {
        item = { ...item };
        item.resourceLabel = item.label;
        item.resourceIp = item.ip;
        item.resourceId = item.id;
        item.resourceName = item.name;
        item.resourceClass = item.metaClass;
        return item;
      });
      this.$emit("confirm", selection);
      this.close();
    },
    selectionChange(selection) {
      this.selection = selection;
    },
  },
};
