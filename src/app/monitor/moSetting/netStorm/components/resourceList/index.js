import { trimString } from "@/utils/index";
import { state, resourceMutations, linkMutations } from "../../store/index";
import PortList from "../portList/index.vue";
import AddResourceDialog from "../addResourceDialog/index.vue";
import { getResourceTableConfig } from "./utils/config";

export default {
  name: "ResourceList",
  components: {
    PortList,
    AddResourceDialog,
  },
  computed: {
    resourceList() {
      return state.resourceList;
    },
    selected() {
      return this.resourceList.map((item) => item.resourceId);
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
      resourceMutations.add({ list: resourceList });
      linkMutations.add({ list: resourceLinks });
    },
    singleDeleteResource(row) {
      resourceMutations.delete({ list: [row] });
    },
    batchDeleteResource() {
      const selection = this.$refs.resourceTable.getSelection();
      resourceMutations.delete({ list: selection });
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
  },
};
