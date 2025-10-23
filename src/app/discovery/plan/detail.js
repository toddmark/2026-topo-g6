import { debounce } from "lodash";
import planService from "@/api/discovery/planService.js";
import autoDiscoverDialog from "./components/autoDiscoverDialog/index.vue";
import { getDefaultPlan, getAutoDiscoveryDialogCfg } from "./utils/config";
import { RES_COMP } from "./utils/constant";

export default {
  name: "DiscoveryPlanDetail",
  props: {
    name: "",
  },
  components: {
    autoDiscoverDialog,
  },
  data() {
    return {
      id: this.$route.params.id,
      plan: {},
      sampling: getAutoDiscoveryDialogCfg(),
      hideMap: { samplingAppId: true },
      initQuerySamplingFinished: false,
      queryPlanFinished: false,
      hasIpLicense:false,
    };
  },
  computed: {
    routeName() {
      return this.$route.name || "";
    },
    ifAddMode() {
      // 是否是新增模式
      return this.routeName.includes("Add");
    },
    ifEditMode() {
      // 是否是编辑模式
      return this.routeName.includes("Edit");
    },
    ifViewMode() {
      // 是否是详情只读模式
      return this.routeName.includes("View");
    },
    planDataLoaded() {
      return this.queryPlanFinished && this.initQuerySamplingFinished;
    },
    formProps() {
      const { ifAddMode, ifEditMode } = this;

      return {
        method: {
          ignore: ifAddMode || ifEditMode ? ["refresh"] : [],
        },
      };
    },
  },
  watch: {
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
    planDataLoaded: {
      handler(val) {
        if (this.ifEditMode && val) {
          this.$watchPropsChange(["plan"]);
        }
      },
    },
  },
  created() {
    this.plan = getDefaultPlan({ vm: this });
    if (this.ifAddMode) {
      this.fetchIpLicense();
    }
    if (this.ifViewMode || this.ifEditMode) {
      this.get().then(() => {
        this.$nextTick(() => {
          this.queryPlanFinished = true;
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
          } else {
            this.$error("读取失败", res);
          }
        })
        .catch((err) => {
          this.$error("读取失败", err);
          console.log(err);
        });
    },
    async save() {
      const result = await this.$refs.discoverForm.validate();

      if (!result) return;

      const params = JSON.parse(JSON.stringify(this.plan));

      params.mode = RES_COMP;

      if (params.importMode !== "auto" || params.method !== "direct") {
        params.topologyList = [];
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
              setTimeout(() => {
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
    },
    initQuerySampling() {
      this.initQuerySamplingFinished = true;
    },
    openAutoDiscoverDialog() {
      this.sampling.visible = true;
    },
    closeAutoDiscoverDialog() {
      this.sampling = getAutoDiscoveryDialogCfg();
    },
    fetchIpLicense() {
      planService.hasIpLicense()
        .then((res) => {
          this.hasIpLicense = res.status === 200 ? res.data : false;
          // 没有ip认证数量，排除ip设备
          if (!this.hasIpLicense) {
            this.plan.excludeMetaClasses = [...this.plan.excludeMetaClasses, "ipDevice"];
          }
        })
        .catch(() => {
          // 失败默认排除ip设备
          this.plan.excludeMetaClasses = [...this.plan.excludeMetaClasses, "ipDevice"];
        });
    },
  },
};
