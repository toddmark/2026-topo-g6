import { debounce } from "lodash";

import stormService from "@/api/monitor/netStormSetting.js";
import noticeMethodService from "@/api/monitor/noticeMethodService";

import jsonData from "@/app/monitor/topology/g6Assets/loading.json";

import ResourcePicker from "@/app/components/resource/picker/index.vue";
import SamplingSelect from "@/app/components/sampling-select/index.vue";
import AlarmInput from "@/app/components/alarm/input";

import { formatStormNodeConfigList } from "./utils/format";

import ResourceTabs from "./components/resourceTabs/index.vue";

import {
  getDefaultForm,
  getIndicatorCheckList,
  getTestResultTable,
  resourceIndicatorKeys,
} from "./utils/config";

export default {
  name: "NetStormAddOrEdit",
  components: {
    SamplingSelect,
    ResourcePicker,
    AlarmInput,
    ResourceTabs,
  },
  data() {
    return {
      form: getDefaultForm(),
      rules: {
        label: [{ required: true, message: "不能为空", trigger: "blur" }],
        interval: [{ required: true, message: "不能为空", trigger: "blur" }],
      },
      indicatorCheckList: getIndicatorCheckList(),
      resourceIndicatorKeys,
      selectedLabel: "系统默认采集器",
      noticeMethodOptions: [],
      lottieOptions: {
        jsonData,
      },
      stormNodeConfigList: [],
      resourceLinks: [],
      testLoading: false,
      testResult: false,
      testBeeperResult: "",
      testResultForm: {},
      testResultTable: getTestResultTable(),
    };
  },
  computed: {
    device() {
      const enableDevice = this.stormNodeConfigList.filter(
        (item) => item.enable
      );
      const trueDevice = Array.from(
        new Set(enableDevice.map((item) => item.resourceId))
      );
      return trueDevice.length;
    },
    port() {
      const enableDevice = this.stormNodeConfigList.filter(
        (item) => item.enable && item.portLabel
      );
      return enableDevice.length;
    },
    vlan() {
      const enableDevice = this.stormNodeConfigList.filter(
        (item) => item.enable && item.portVlan
      );

      let allVlan = [];
      enableDevice.forEach((item) => {
        if (item.portVlan.includes(",")) {
          allVlan = allVlan.concat(item.portVlan.split(","));
        } else {
          allVlan.push(item.portVlan);
        }
      });

      return new Set(allVlan).size;
    },
    // 是否是新增模式
    ifAddMode() {
      return this.$route.name.includes("Add");
    },
    // 是否是编辑模式
    ifEditMode() {
      return this.$route.name.includes("Edit");
    },
    // 是否是详情只读模式
    ifDetailMode() {
      return this.$route.name.includes("Preview");
    },
    ifShowResourceIndicator() {
      return resourceIndicatorKeys.some((key) => Boolean(this.form[key]));
    },
  },
  watch: {
    "form.label": {
      handler: debounce(function (val) {
        if (!this.form.id) {
          return;
        }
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
      this.form = {
        ...this.form,
        cpu: "",
        collectorInPkt: "",
        inPkt: "",
        outPkt: "",
        inDiscard: "",
        outDiscard: "",
      };
    }
  },
  mounted() {
    const { resourceId } = this.$route.params;

    if (resourceId) {
      this.form.label = "拓扑快捷创建";
      // todo ...request resource
    } else {
      if (this.ifDetailMode || this.ifEditMode) {
        this.getDetail().then(() => {
          this.$nextTick(() => {
            this.ifEditMode &&
              this.$watchPropsChange(["form", "stormNodeConfigList"]);
          });
        });
      }
    }

    this.queryNoticeMethodOptions();
  },
  methods: {
    queryNoticeMethodOptions() {
      const config = {
        pageNum: 1,
        pageSize: 10000,
        filters: [],
        order: "",
        sort: { column: "updatedTime", order: "desc" },
        noticeType: "alarm",
      };

      return noticeMethodService.queryConfigList(config).then((res) => {
        if (res.status == 200) {
          let systemNoticeMethod = null;

          this.noticeMethodOptions = res.data.rows.map((item) => {
            if (item.flag === "0") {
              systemNoticeMethod = item;
            }

            return {
              label: item.label,
              value: item.id,
            };
          });

          if (this.ifAddMode && systemNoticeMethod) {
            this.form.noticeMethodId = systemNoticeMethod.id;
          }
        } else {
          this.$errorTip(res.message);
        }
      });
    },
    getDetail() {
      const id = this.$route.params.id;
      return stormService.getInfo(id).then(async (res) => {
        if (res.status === 200) {
          this.form = res.data;
          const { stormNodeConfigList, resourceLinks } =
            await formatStormNodeConfigList({
              stormNodeConfigList: this.form.stormNodeConfigList,
              vm: this,
            });

          this.stormNodeConfigList = stormNodeConfigList;
          this.resourceLinks = resourceLinks;
        } else {
          this.$errorTip(res.message);
        }
      });
    },
    goback() {
      if (this.unsave) {
        this.$hiteConfirm("有数据未保存，要返回吗?", "提示", {
          confirmButtonText: "继续",
          cancelButtonText: "取消",
          type: "warning",
        })
          .then(() => {
            this.$backPage({ to: { name: "stormSetting" }, close: true });
          })
          .catch(() => {
            this.$message({
              type: "info",
              message: "已取消操作",
            });
          });
      } else {
        this.$backPage({ to: { name: "stormSetting" }, close: true });
      }
    },
    save() {
      const saveCallBack = (res) => {
        if (res.status === 200) {
          this.$message({
            message: "保存成功",
            type: "success",
          });
          this.getDetail().then(() => {
            this.$nextTick(() => {
              this.unsave = false;
            });
          });
          if (res.data) {
            if (!this.form.id) {
              this.$toPage(
                {
                  name: "stormSettingEdit",
                  params: {
                    id: res.data.id,
                  },
                },
                true
              );
            }
          }
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message);
        }
      };

      this.form.collectorCount = this.device + this.port;
      this.form.stormNodeConfigList = this.stormNodeConfigList;
      this.form.deviceCount = this.device;
      this.form.portCount = this.port;
      this.form.vlanCount = this.vlan;

      this.$refs.form.validate((valid) => {
        if (valid) {
          const form = { ...this.form };

          if (form.noticeMethodId === "") {
            form.noticeMethodId = null;
          }

          if (form.id) {
            stormService.edit(form).then((res) => {
              saveCallBack(res);
            });
          } else {
            stormService.create(form).then((res) => {
              saveCallBack(res);
            });
          }
        }
      });
    },
    testEvent() {
      this.testLoading = true;
      this.testResult = true;
      this.testBeeperResult = Date.now();

      const newForm = {
        ...this.form,
        topic: "storm_test_result",
        stormNodeConfigList: this.stormNodeConfigList,
      };

      stormService.test(newForm).then((res) => {
        if (res.status === 200) {
        } else {
          this.testLoading = false;
          this.$errorTip(res.message);
        }
      });
    },
    goEdit() {
      this.$toPage(
        {
          name: "stormSettingEdit",
          params: {
            id: this.form.id,
          },
        },
        true
      );
    },
    addNewRule() {
      this.$toPage({
        name: "stormSettingAdd",
      });
    },
    samplingSelectChange(id, item) {
      if (item) {
        this.selectedLabel = item.label;
      }
    },
    listenWebsocket(val) {
      this.testBeeperResult = "";

      if (val.storm_test_result.length > 0) {
        this.testResultForm = JSON.parse(val.storm_test_result[0]);
        this.testResult = false;
        this.$message({
          message: "操作成功" || res.message,
          type: "success",
        });
      }
    },
  },
};
