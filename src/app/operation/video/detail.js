import { debounce } from "lodash";
import resourcePicker from "@/app/components/resource/picker/index.vue";
import imgSetting from "@/app/components/imgSetting";
import { getDefaultForm, getRules, getVideoReportStyle } from "./utils/constant";
import videoDevSettingService from "@/api/operation/videoDevSettingService";

export default {
  name: "Detail",
  components: { resourcePicker, imgSetting },
  data() {
    const defaultForm = getDefaultForm({ vueIns: this });
    defaultForm.id = this.$route.params.id;

    return {
      form: defaultForm,
      rules: getRules({ vueIns: this }),
    };
  },
  computed: {
    ifAddMode() {
      return this.$route.name.includes("Add"); // 是否是新增模式
    },
    ifEditMode() {
      return this.$route.name.includes("Edit"); // 是否是编辑模式
    },
    ifDetailMode() {
      return this.$route.name.includes("Detail"); // 是否是详情只读模式
    },
  },
  watch: {
    "form.ruleName": {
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
    if (this.ifEditMode || this.ifDetailMode) {
      this.queryDetail(this.form.id).then(() => {
        this.$nextTick(() => {
          this.ifEditMode && this.$watchPropsChange(["form"]);
        });
      });
    } else {
      this.$nextTick(() => {
        this.$watchPropsChange(["form"])
      })
    }
  },
  methods: {
    queryDetail(id) {
      return videoDevSettingService.getSetting(id).then((res) => {
        if (res.status === 200) {
          this.form = res.data
          if (this.form.styleConfig && this.form.styleConfig.length) {
            this.form.styleConfig.sort((a, b) => a.sort - b.sort);
          } else {
            this.form.styleConfig = JSON.parse(JSON.stringify(getVideoReportStyle()));
            this.form.styleConfig.forEach((item) => (item.enable = false));
          }
        } else {
          this.$errorTip(res.message)
        }
      });
    },
    async goback() {
      if (this.unsave) {
        const { action } = await this.$commonHiteConfirm({
          text: "有数据未保存，要返回吗?",
        });

        if (action !== "confirm") return;
      }

      this.$backPage({
        to: {
          name: "videoRules",
        },
        close: true,
      });
    },
    goEdit() {
      this.$toPage(
        {
          name: "videoRuleEdit",
          params: {
            id: this.form.id,
          },
        },
        true
      );
    },
    save() {
      this.$refs.form.validate(async (valid, unPassFields) => {
        if (valid) {
          if(this.ifAddMode) {
            videoDevSettingService.saveSetting(this.form).then((res) => {
              if (res.status === 200) {
                this.$message({
                  message: "保存成功",
                  type: "success",
                });
                this.$toPage(
                  {
                    name: "videoRuleEdit",
                    params: {
                      id: res.data.id,
                    },
                  },
                  true
                );
              } else {
                this.$errorTip(res.message);
              }
            })
          } else {
            videoDevSettingService.editSetting(this.form).then((res) => {
              if (res.status === 200) {
                this.$message({
                  message: "保存成功",
                  type: "success",
                });
                this.queryDetail(this.form.id).then(() => {
                  this.$nextTick(() => {
                    this.unsave = false
                  })
                });
              } else {
                this.$errorTip(res.message);
              }
            })
          }
        }
      });
    },
    // 跳转到添加页
    goAdd() {
      this.$toPage({
        name: "videoRuleAdd",
      });
    },
  },
};
