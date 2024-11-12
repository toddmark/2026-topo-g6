import metaResource from "@/app/components/meta/resource/index.vue";
import radarDark from "../../utils/radar-dark.json";
import radarLight from "../../utils/radar-light.json";
import { getCategoryTree } from "@/api/topology";

export default {
  components: {
    metaResource,
  },
  props: {
    params: {
      type: Object,
      required: true,
    },
  },
  data() {
    let meta = "custom";
    if (
      this.params.metaClasses == null ||
      this.params.metaClasses.length == 0
    ) {
      meta = "all";
    }
    return {
      meta: meta,
      showTopoSelect: false,
      topoLabelMap: {},
      topologyListLabel: []
    };
  },
  computed: {
    radar() {
      if (this.$$theme == "dark") {
        return { jsonData: radarDark };
      } else {
        return { jsonData: radarLight };
      }
    },
  },
  created() {
    this.initTopoList().then(() => {
      if(this.params.topologyList && this.params.topologyList.length > 0) {
        this.topologyListLabel = this.params.topologyList.map(id => ({id, label: this.topoLabelMap[id]}))
      }
      this.showTopoSelect = true
    })
  },
  methods: {
    initTopoList() {
      return getCategoryTree().then((res) => {
        if (res.data.length > 0) {
          const resortTree = (branch, parentId) => {
            branch.forEach((item, index) => {
              if (item.children && item.children.length > 0) {
                resortTree(item.children, item.id);
              }
              const { id, isLeaf } = item;
              // item.treeId = `${item.id}-${item.isLeaf}`;
              item.treeId = item.id;
              item.disabled = !isLeaf;
              this.topoLabelMap[id] = item.label
            });
          };
          const topoTreeData = res.data.filter(item => item.name !== "subnet" && item.name !== "default_topology" );
          resortTree(topoTreeData, 0);
        }
      });
    },
  },
  watch: {},
};
