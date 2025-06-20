import { debounce } from "lodash";
import resourcePicker from "@/app/components/resource/picker/index.vue";
import imgSetting from "@/app/components/imgSetting";
import { getDefaultForm, getRules, getVideoReportStyle } from "./utils/constant";
import videoRuleService from "@/api/operation/videoRuleService";
import videoSettingService from '@/api/operation/videoSettingService.js';
import { queryRuleData, getRule } from "./utils/request";

export default {
  name: "Detail",
  components: { resourcePicker, imgSetting },
  data() {
    const defaultForm = getDefaultForm({ vueIns: this });
    defaultForm.id = this.$route.params.id;

    return {
      form: defaultForm,
      reportId: this.$route.params.reportId,
      rules: getRules({ vueIns: this }),
      defaultSettingsConfig: [],
      settingsForm: {
        frameRate: null,
        inspectFrameNum: null,
        frameStepLength: null,
        frameWidth: null,
        frameHeight: null,
        signalThreshold: null,
        blockThreshold: null,
        blockInspectThreshold: null,
        brightnessThresholdLow: null,
        brightnessThresholdHigh: null,
        snowNoiseThreshold: null,
        snowNoiseKsize: null,
        sharpnessThreshold: null,
        sharpnessModel: null,
        jitterDetectX: null,
        jitterDetectY: null,
        cameraMoveThreshold: null,
        viewFreezeThreshold: null,
        viewFreezeDetect: null,
        lineNoiseThreshold: null,
        lineNoiseDetect: null,
        colorThreshold: null
      },
      tooltipData: {
        frameRate: null,
        inspectFrameNum: null,
        frameStepLength: null,
        frameWidth: null,
        frameHeight: null,
        signalThreshold: null,
        blockThreshold: null,
        blockInspectThreshold: null,
        brightnessThresholdLow: null,
        brightnessThresholdHigh: null,
        snowNoiseThreshold: null,
        snowNoiseKsize: null,
        sharpnessThreshold: null,
        sharpnessModel: null,
        // jitterThreshold: null,
        jitterDetectX: null,
        jitterDetectY: null,
        cameraMoveThreshold: null,
        // cameraMoveDetectX: null,
        // cameraMoveDetectY: null,
        viewFreezeThreshold: null,
        viewFreezeDetect: null,
        lineNoiseThreshold: null,
        lineNoiseDetect: null,
        colorThreshold: null
      },
      settingsRules: {
      },
      dialogSettingsVisible: false,
      strategyFileds: {},
      showStrategyFileds: []
    };
  },
  computed: {
    routeName() {
      return this.$route.name || "";
    },
    ifAddMode() {
      return this.routeName.includes("Add"); // 是否是新增模式
    },
    ifEditMode() {
      return this.routeName.includes("Edit"); // 是否是编辑模式
    },
    ifDetailMode() {
      return this.routeName.includes("Detail"); // 是否是详情只读模式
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
    this.getDefaultSettingConfig()
  },
  methods: {
    async queryDetail(id) {
      let result = null;

      if (this.ifEditMode) {
        result = await getRule({ id });
      } else if (this.ifDetailMode) {
        result = await queryRuleData({ id, reportId: this.reportId, vm: this });
      }

      if (!result.success) {
        this.$errorTip(result.message);
        return;
      }

      if (result.data) {
        this.form = result.data;
        this.$nextTick(() => this.$refs.form.clearValidate());

        this.settingsForm = {
          frameRate: null,
          inspectFrameNum: null,
          frameStepLength: null,
          frameWidth: null,
          frameHeight: null,
          signalThreshold: null,
          blockThreshold: null,
          blockInspectThreshold: null,
          brightnessThresholdLow: null,
          brightnessThresholdHigh: null,
          snowNoiseThreshold: null,
          snowNoiseKsize: null,
          sharpnessThreshold: null,
          sharpnessModel: null,
          jitterDetectX: null,
          jitterDetectY: null,
          cameraMoveThreshold: null,
          viewFreezeThreshold: null,
          viewFreezeDetect: null,
          lineNoiseThreshold: null,
          lineNoiseDetect: null,
          colorThreshold: null,
        };

        if (this.form.inspectThreshold) {
          for (let key of Object.keys(this.form.inspectThreshold)) {
            this.settingsForm[key] =
              this.form.inspectThreshold[key] != null
                ? Number(this.form.inspectThreshold[key])
                : null;
          }
        }

        if (this.form.styleConfig && this.form.styleConfig.length) {
          this.form.styleConfig.sort((a, b) => a.sort - b.sort);
        } else {
          this.form.styleConfig = JSON.parse(
            JSON.stringify(getVideoReportStyle())
          );
          this.form.styleConfig.forEach((item) => (item.enable = false));
        }
      } else {
        this.$errorTip("规则已删除");
      }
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
            videoRuleService.saveRule(this.form).then((res) => {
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
            videoRuleService.editRule(this.form).then((res) => {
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
    async openSettings() {
      this.showStrategyFileds = []
      this.form.inspectStrategy.forEach(s => {
        if(this.strategyFileds[s]) {
          this.showStrategyFileds.push(...this.strategyFileds[s].map(item => item.name))
        }
      })
      this.defaultSettingsConfig && this.defaultSettingsConfig.forEach(config => {
        if(this.settingsForm[config.name] == null) {
          this.settingsForm[config.name] = config.value != null? Number(config.value): null
        }
      })
      this.dialogSettingsVisible = true
    },
    closeSettings() {
      this.settingsForm = {
        frameRate: null,
        inspectFrameNum: null,
        frameStepLength: null,
        frameWidth: null,
        frameHeight: null,
        signalThreshold: null,
        blockThreshold: null,
        blockInspectThreshold: null,
        brightnessThresholdLow: null,
        brightnessThresholdHigh: null,
        snowNoiseThreshold: null,
        snowNoiseKsize: null,
        sharpnessThreshold: null,
        sharpnessModel: null,
        jitterDetectX: null,
        jitterDetectY: null,
        cameraMoveThreshold: null,
        viewFreezeThreshold: null,
        viewFreezeDetect: null,
        lineNoiseThreshold: null,
        lineNoiseDetect: null,
        colorThreshold: null
      }
      if(this.form.inspectThreshold) {
        for(let key of Object.keys(this.form.inspectThreshold)) {
          this.settingsForm[key] = this.form.inspectThreshold[key] != null? Number(this.form.inspectThreshold[key]): null
        }
      }
      this.dialogSettingsVisible = false
    },
    confirmSettings() {
      this.$refs.settingsForm.validate((valid) => {
        if (valid) {
          this.form.inspectThreshold = {}
          for(const [k, v] of Object.entries(this.settingsForm)) {
            this.form.inspectThreshold[k] = v
          }
          this.closeSettings()
        } else {
          return false;
        }
      });
    },
    getDefaultSettingConfig() {
      return videoSettingService.getSetting().then(res => {
        this.defaultSettingsConfig = res.data
        this.defaultSettingsConfig && this.defaultSettingsConfig.forEach(config => {
          this.tooltipData[config.name] = config.description
        })
        let categories = this.$store.getters.dictionaryInfo.video_inspect_strategy.options;
        this.strategyFileds = {}
        categories.forEach(cate => {
          this.defaultSettingsConfig.forEach(item => {
            if(item.strategy === cate.value) {
              if(!this.strategyFileds[item.strategy]) {
                this.strategyFileds[item.strategy] = [item]
              } else {
                this.strategyFileds[item.strategy].push(item)
              }
            }
          })
        })

      })
    },
  },
};
