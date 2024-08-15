import ResourceList from "@/app/components/resource/list/index.vue";
import { queryLinkData } from "../../utils/request";
import { formatStormNodeConfigList } from "../../utils/format";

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
      addSwitchAndPortsBtnLoading: false,
      addSwitchBtnLoading: false,
      selection: [],
    };
  },
  methods: {
    close() {
      this.visible = false;
    },
    async addSwitchAndPorts() {
      if (this.selection.length === 0) return;

      this.addSwitchAndPortsBtnLoading = true;

      let { list: resourceList, linkList: resourceLinks } = await queryLinkData(
        {
          resourceIds: this.selection.map((item) => item.id),
          vm: this,
        }
      );

      this.addSwitchAndPortsBtnLoading = false;

      this.$emit("confirm", { resourceList, resourceLinks });
      this.close();
    },
    async addSwitch() {
      if (this.selection.length === 0) return;

      this.addSwitchBtnLoading = true;

      const stormNodeConfigList = this.selection.map((item) => {
        item = { ...item };
        item.resourceLabel = item.label;
        item.resourceIp = item.ip;
        item.resourceId = item.id;
        item.resourceName = item.name;
        item.resourceClass = item.metaClass;
        item.portList = [];
        return item;
      });

      const { stormNodeConfigList: resourceList, resourceLinks } =
        await formatStormNodeConfigList({
          stormNodeConfigList,
          vm: this,
        });

      this.addSwitchBtnLoading = false;

      this.$emit("confirm", { resourceList, resourceLinks });
      this.close();
    },
    selectionChange(selection) {
      this.selection = selection;
    },
  },
};
