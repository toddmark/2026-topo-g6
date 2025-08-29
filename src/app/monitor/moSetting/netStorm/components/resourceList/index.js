import { splitString, trimString } from "@/utils/index";
import PortList from "../portList/index.vue";
import AddResourceDialog from "../addResourceDialog/index.vue";
import { getResourceTableConfig } from "./utils/config";

export default {
  name: "ResourceList",
  components: {
    PortList,
    AddResourceDialog,
  },
  props: {
    list: {
      type: Array,
      default: () => [],
    },
    readonly: {
      type: Boolean,
      default: false,
    },
  },
  computed: {
    selected() {
      return this.list.map((item) => item.resourceId);
    },
  },
  data() {
    return {
      resourceTableConfig: getResourceTableConfig({ vm: this }),
      addResourceDialogVisible: false,
    };
  },
  methods: {
    openAddResourceDialog() {
      this.addResourceDialogVisible = true;
    },
    addResource({ resourceList, resourceLinks }) {
      this.$emit("add-resource", { list: resourceList });
      this.$emit("add-link", { list: resourceLinks });
    },
    singleDeleteResource(row) {
      this.$emit("delete-resource", { list: [row] });
    },
    handleSortChange(sort) {
      this.$emit("sortChange", sort);
    },
    batchDeleteResource() {
      const selection = this.$refs.resourceTable.getSelection();
      this.$emit("delete-resource", { list: selection });
    },
    joinValues({ portList, key }) {
      const list = [];
      let record = new Map();

      portList.forEach((item) => {
        const value = trimString(item[key]);
        if (value != "" && !record.has(value)) {
          list.push(value);
          record.set(value, true);
        }
      });

      record = null;

      return list.join("，");
    },
    joinVlanValues({ portList, key }) {
      const list = [];
      let record = new Map();

      portList.forEach((item) => {
        const vlans = splitString({ data: trimString(item[key]) });

        vlans.forEach((vlan) => {
          if (vlan != "" && !record.has(vlan)) {
            list.push(vlan);
            record.set(vlan, true);
          }
        });
      });

      record = null;

      return list.join("，");
    },
  },
};
