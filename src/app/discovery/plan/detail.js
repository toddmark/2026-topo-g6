import { debounce } from "lodash";
import planService from "@/api/discovery/planService.js";
import metaResource from "@/app/components/meta/resource/index.vue";
import topoSelect from "@/app/components/topo/select/index.vue";
import autoDiscoverDialog from "./components/autoDiscoverDialog/index.vue";
import { getRules } from "./utils/config";
import { getDefaultPlan, getAutoDiscoveryDialogCfg } from "./utils/config";
import radarDark from "../radar-dark.json";
import radarLight from "../radar-light.json";

export default {
  name: "DiscoveryPlanDetail",
  props: {
    name: "",
  },
  components: {
    metaResource,
    autoDiscoverDialog,
    topoSelect,
  },
  data() {
    return {
      id: this.$route.params.id,
      plan: {},
      meta: "all",
      sampling: getAutoDiscoveryDialogCfg(),
      rules: {},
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

    if (this.ifViewMode || this.ifEditMode) {
      this.get().then(() => {
        this.$nextTick(() => {
          if (this.ifEditMode) {
            this.$watchPropsChange(["plan", "meta"]);
          }
        });
      });
    }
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
      return planService
        .get(this.id)
        .then((res) => {
          if (res.status == 200) {
            this.plan = res.data;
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
    hasSubnetAuth() {
      return this.$store.getters.roles.includes("subnetTopology");
    },
  },
};
