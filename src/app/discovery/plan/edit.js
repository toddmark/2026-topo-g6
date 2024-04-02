import planService from "@/api/discovery/planService.js";
import discoveryService from "@/api/discovery/discover.js";
import metaResource from "@/app/components/meta/resource/index.vue";
import samplingSelect from "@/app/components/sampling-select/index.vue";
import radarDark from "../radar-dark.json"
import radarLight from "../radar-light.json"
import { debounce } from "lodash";

export default {
  props: {
    name: ""
  },
  components: {
    metaResource,
    samplingSelect
  },
  computed: {
    radar() {
      if (this.$$theme == 'dark') {
        return { jsonData: radarDark };
      } else {
        return { jsonData: radarLight };
      }
    }
  },
  created() {
    this.get().then(() => {
      this.$nextTick(() => {
        this.$watchPropsChange(['plan', 'meta'] )
      })
    });
  },
  data() {
    return {
      id: this.$route.params.id,
      plan: {
      },
      meta: "custom",
      sampling: {
        visible: false,
        samplingAppId: null
      },
      rules: {
        label: [{ required: true, message: "不能为空", trigger: "blur" }],
        ipRanges: [{ required: true, type: "array", message: "不能为空", trigger: "blur" }],
        metaClasses: [{ required: true, message: "不能为空", trigger: "change" }],
      }
    }
  },
  methods: {
    goAdd() {
      this.$toPage({
        name: 'discoveryPlanAdd'
      })
    },
    goBack() {
      if(this.unsave) {
        this.$hiteConfirm('有数据未保存，要返回吗?', '提示', {
          confirmButtonText: '继续',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          this.$toPage({
            name: 'discoveryPlan'
          }, true)
        }).catch(() => {
          this.$message({
            type: 'info',
            message: '已取消操作'
          })
        })
      } else {
        this.$toPage({
          name: 'discoveryPlan'
        }, true)
      }
    },
    get() {
      return planService.get(this.id).then(res => {
        if (res.status == 200) {
          this.plan = res.data;
          if (this.plan.metaClasses == null || this.plan.metaClasses.length == 0) {
            this.meta = "all";
          }
        } else {
          this.$error("读取失败", res);
        }
      }).catch(err => {
        this.$error("读取失败", err);
        console.log(err);
      })
    },
    save() {
      this.$refs.form.validate((valid) => {
        if (valid) {
          planService.save(this.plan).then(res => {
            if (res.status == 200) {
              this.$success("保存成功");
              this.plan = res.data;
              this.$nextTick(() => {
                this.unsave = false
              })
            } else {
              this.$error("保存失败", res);
            }
          }).catch(err => {
            this.$error("保存失败", err);
            console.log(err);
          })
        } else {
          return false;
        }
      });
    },
    start(row, index) {
      this.sampling.visible = true;
    },
    startPlan() {
      let params = { id: this.id, samplingAppId: this.sampling.samplingAppId }
      discoveryService.start(params).then(res => {
        if (res.status == 200) {
          this.closeSampling();
          this.$success("启动成功");
          this.$toPage({ name: "discoveryRecordDetail", params: { id: res.data } });
        } else {
          this.$error("启动失败", res);
        }
      }).catch(err => {
        this.$error("启动失败", err);
      });
    },
    closeSampling() {
      this.sampling.visible = false;
      this.sampling.samplingAppId = null;
    },
  },
  watch: {
    "meta": {
      handler(val) {
        if (val == "all") {
          this.plan.metaClasses.splice(0, this.plan.metaClasses.length);
        }
      }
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
};