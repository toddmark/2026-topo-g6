import { debounce } from "lodash";
import planService from "@/api/discovery/planService.js";
import metaResource from "@/app/components/meta/resource/index.vue";
import autoDiscoverDialog from "./components/autoDiscoverDialog/index.vue";
import { getRules } from "./utils/config";
import { getDefaultPlan, getAutoDiscoveryDialogCfg } from "./utils/config";
import radarDark from "../radar-dark.json";
import radarLight from "../radar-light.json";
import { getCategoryTree } from "@/api/topology";

export default {
  name: "DiscoveryPlanDetail",
  props: {
    name: "",
  },
  components: {
    metaResource,
    autoDiscoverDialog,
  },
  data() {
    return {
      id: this.$route.params.id,
      plan: {},
      meta: "all",
      sampling: getAutoDiscoveryDialogCfg(),
      rules: {},
      topoTreeData: [],
      topoTreeDialog: false,
      virtualNodeDefaultCheckedKeys: [],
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
    ifAddMode() {
      // 是否是新增模式
      return this.$route.name.includes("Add");
    },
    ifEditMode() {
      // 是否是编辑模式
      return this.$route.name.includes("Edit");
    },
    ifViewMode() {
      // 是否是详情只读模式
      return this.$route.name.includes("View");
    },
    ifMethodDirect() {
      return this.plan.method === "direct";
    },
    ifMetaCustom() {
      return this.meta === "custom";
    },
  },
  watch: {
    meta: {
      handler(val) {
        if (val == "all") {
          this.plan.metaClasses.splice(0, this.plan.metaClasses.length);
        }
      },
    },
    "plan.label": {
      handler: debounce(function (val) {
        const { path } = this.$route;
        this.$updateVisitedView({
          path,
          subTitle: val,
        });
      }, 300),
      immediate: true,
    },
  },
  created() {
    this.plan = getDefaultPlan({ vm: this });
    this.rules = getRules({ vm: this });
    this.initTopoList().finally(() => {
      if (this.ifViewMode || this.ifEditMode) {
        this.get().then(() => {
          this.$nextTick(() => {
            if (this.ifEditMode) {
              this.$watchPropsChange(["plan", "meta"]);
            }
          });
        });
      }
    })

  },
  methods: {
    goAdd() {
      this.$toPage({ name: "discoveryPlanAdd" }, true);
    },
    async goBack() {
      if (this.unsave) {
        const { action } = await this.$commonHiteConfirm({
          text: "有数据未保存，要返回吗?",
        });

        if (action !== "confirm") return;
      }

      this.$backPage({ to: { name: "discoveryPlan" }, close: true });
    },
    goEdit() {
      this.$toPage(
        {
          name: "discoveryPlanEdit",
          params: {
            id: this.id,
          },
        },
        true
      );
    },
    get() {
      this.virtualNodeDefaultCheckedKeys = []
      return planService
        .get(this.id)
        .then((res) => {
          if (res.status == 200) {
            this.plan = res.data;
            if(this.plan.topologyList && this.plan.topologyList.length > 0) {
              this.topologyListLabel = this.plan.topologyList.map(id => ({id, label: this.topoLabelMap[id]}))
              this.virtualNodeDefaultCheckedKeys = this.plan.topologyList;
            }
            const isMetaClsEmpty =
              this.plan.metaClasses == null ||
              this.plan.metaClasses.length == 0;

            this.meta = isMetaClsEmpty ? "all" : "custom";
          } else {
            this.$error("读取失败", res);
          }
        })
        .catch((err) => {
          this.$error("读取失败", err);
          console.log(err);
        });
    },
    save() {
      this.$refs.form.validate((valid) => {
        if (valid) {
          const params = JSON.parse(JSON.stringify(this.plan))
          if(params.importMode !== 'auto' || params.method !== 'direct') {
            params.topologyList = []
          }
          planService
            .save(params)
            .then((res) => {
              if (res.status == 200) {
                this.$success("保存成功");

                if (this.ifAddMode) {
                  this.$toPage(
                    { name: "discoveryPlanEdit", params: { id: res.data.id } },
                    true
                  );
                } else if (this.ifEditMode) {
                  this.plan = res.data;
                  this.$nextTick(() => {
                    this.unsave = false;
                  });
                }
              } else {
                this.$error("保存失败", res);
              }
            })
            .catch((err) => {
              this.$error("保存失败", err);
              console.log(err);
            });
        } else {
          return false;
        }
      });
    },
    handleMethodChange() {
      this.$refs.form.clearValidate(["ipRanges"]);
    },
    openAutoDiscoverDialog() {
      this.sampling.visible = true;
    },
    closeAutoDiscoverDialog() {
      this.sampling = getAutoDiscoveryDialogCfg();
    },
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
          this.topoTreeData = res.data.filter(item => item.name !== "subnet" && item.name !== "default_topology" );
          resortTree(this.topoTreeData, 0);
          this.showTopoSelect = true
        }
      });
    },
    virtualNodeTreeCheck(data, { checkedNodes, checkedKeys }) {
      // const selectedLength = this.$refs.virtualNodeTree.getCheckedKeys().length;
      // if (selectedLength === 0) {
      //   this.$refs.virtualNodeTree.setCheckedNodes([]);
      // } else {
      //   this.$refs.virtualNodeTree.setCheckedNodes([data]);
      // }
    },

    deleteTopoItem(item) {
      const index = this.plan.topologyList.findIndex(id => id === item.id )
      this.plan.topologyList.splice(index, 1)
    },
    hasSubnetAuth() {
      return this.$store.getters.roles.includes("subnetTopology");
    },
    cancelVirtualNode() {
      this.$refs.virtualNodeTree.setCheckedKeys([]);
      this.topoTreeDialog = false;
    },
    openTopoTreeDialog() {
      this.topoTreeDialog = true
      this.$nextTick(() => {
        this.$refs.virtualNodeTree.setCheckedKeys(this.virtualNodeDefaultCheckedKeys)
      })
    },
    confirmTopoSelected() {
      const topoIds = this.$refs.virtualNodeTree.getCheckedKeys()
      if(!topoIds || topoIds.length === 0) {
        this.$message({
          message: '请选择拓朴图',
          type: 'warning'
        });
        return
      }
      this.plan.topologyList = topoIds
      this.topologyListLabel = this.plan.topologyList.map(id => ({id, label: this.topoLabelMap[id]}))
      this.topoTreeDialog = false;
    }
  },
};
