import { debounce } from "lodash";

import stormService from "@/api/monitor/netStormSetting.js";
import noticeMethodService from "@/api/monitor/noticeMethodService";

import jsonData from "@/app/monitor/topology/g6Assets/loading.json";

import ResourcePicker from "@/app/components/resource/picker/index.vue";
import SamplingSelect from "@/app/components/sampling-select/index.vue";
import AlarmInput from "@/app/components/alarm/input";
import { getObject, list2Map } from "@/utils/index";

import ResourceTabs from "./components/resourceTabs/index.vue";
import RuleAlgorithmDialog from "./components/ruleAlgorithmDialog/index.vue";
import {
  getDefaultForm,
  getIndicatorCheckList,
  getTestResultTable,
  resourceIndicatorKeys,
  getRuleAlgorithmDialogCfg,
} from "./utils/config";
import {
  getDevice,
  getPort,
  getRealDeviceNum,
  getRealPortNum,
  getAllVlanList,
} from "./utils/index";
import { formatStormNodeConfigList } from "./utils/format";
import { queryLinkData } from "./utils/request";
import { getZoom, getTranslate, getAllPositions } from "./utils/index";

export default {
  name: "NetStormAddOrEdit",
  components: {
    SamplingSelect,
    ResourcePicker,
    AlarmInput,
    ResourceTabs,
    RuleAlgorithmDialog,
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
      topology: { zoom: null, tranlate: null },
      testLoading: false,
      testResult: false,
      testBeeperResult: "",
      testResultForm: {},
      testResultTable: getTestResultTable(),
      resourceId: this.$route.params.resourceId,
      id: this.$route.params.id,
      ruleAlgorithmDialogCfg: getRuleAlgorithmDialogCfg(),
    };
  },
  computed: {
    realDeviceNum() {
      const { stormNodeConfigList } = this;
      return getRealDeviceNum({ stormNodeConfigList });
    },
    realPortNum() {
      const { stormNodeConfigList } = this;
      return getRealPortNum({ stormNodeConfigList });
    },
    allVlanList() {
      const { stormNodeConfigList } = this;
      return getAllVlanList({ stormNodeConfigList });
    },
    allVlanString() {
      return this.allVlanList.length > 0
        ? `(${this.allVlanList
            .sort((a, b) => Number(a) - Number(b))
            .join("、")})`
        : "";
    },
    vlan() {
      return this.allVlanList.length;
    },
    routeName() {
      return this.$route.name || "";
    },
    // 是否是新增模式
    ifAddMode() {
      return this.routeName.includes("Add");
    },
    // 是否是编辑模式
    ifEditMode() {
      return this.routeName.includes("Edit");
    },
    // 是否是详情只读模式
    ifDetailMode() {
      return this.routeName.includes("Preview");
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
    } else if (this.ifAddMode) {
      this.form.messageFormat = "${告警规则}，当前值：${当前值}";
    }
  },
  mounted() {
    if (this.resourceId) {
      this.form.label = "拓扑快捷创建";
      this.getQuickAddDetail();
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
    async getQuickAddDetail() {
      const { list: stormNodeConfigList, linkList: resourceLinks } =
        await queryLinkData({
          resourceIds: this.resourceId,
          vm: this,
        });

      this.stormNodeConfigList = stormNodeConfigList;
      this.resourceLinks = resourceLinks;
    },
    getDetail() {
      return stormService.getInfo(this.id).then(async (res) => {
        if (res.status === 200) {
          this.form = res.data;
          const { stormNodeConfigList, resourceLinks } =
            await formatStormNodeConfigList({
              stormNodeConfigList: this.form.stormNodeConfigList,
              vm: this,
            });

          this.stormNodeConfigList = stormNodeConfigList;
          this.resourceLinks = resourceLinks;

          const stormTopologyData = getObject(this.form.stormTopologyData);
          const topology = getObject(stormTopologyData.topology);
          this.topology = topology;

          if (topology.positions) {
            const positionMap = list2Map({
              list: topology.positions,
              key: "resourceId",
            });

            this.stormNodeConfigList = this.stormNodeConfigList.map(
              (resource) => {
                const { resourceId } = resource;
                if (positionMap.has(resourceId)) {
                  const position = positionMap.get(resourceId);
                  resource.x = position.x;
                  resource.y = position.y;
                }

                return resource;
              }
            );
          }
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

          if (this.ifEditMode) {
            this.getDetail().then(() => {
              this.$nextTick(() => {
                this.unsave = false;
              });
            });
          } else {
            // after add successfully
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
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message);
        }
      };

      this.form.collectorCount = this.realDeviceNum + this.realPortNum;
      this.form.stormNodeConfigList = this.stormNodeConfigList;
      this.form.deviceCount = this.realDeviceNum;
      this.form.portCount = this.realPortNum;
      this.form.vlanCount = this.vlan;

      this.$refs.form.validate((valid) => {
        if (valid) {
          const form = { ...this.form };

          if (form.noticeMethodId === "") {
            form.noticeMethodId = null;
          }

          const stormTopologyData = getObject(form.stormTopologyData);
          const topology = getObject(stormTopologyData.topology);

          stormTopologyData.topology = {
            zoom: topology.zoom || null,
            translate: topology.translate || null,
            positions: topology.positions || null,
            resourceIds: this.form.stormNodeConfigList.map(
              (item) => item.resourceId
            ),
          };

          const refResourceTopo = this.$refs.resourceTabs.$refs.resourceTopo;

          // 如果拓扑图已渲染
          if (refResourceTopo) {
            const { graph } = refResourceTopo.$refs.topo.G6UtilIns;
            const zoom = getZoom({ graph });
            const translate = getTranslate({ graph });
            const positions = getAllPositions({ graph });

            stormTopologyData.topology.zoom = zoom;
            stormTopologyData.topology.translate = translate;
            stormTopologyData.topology.positions = positions;
          }

          form.stormTopologyData =
            Object.keys(stormTopologyData).length === 0
              ? null
              : stormTopologyData;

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
      const checked = this.indicatorCheckList.some(item => this.form[item.key])
      if(!checked) {
        this.$message({
          message: "请勾选设备指标",
          type: "warning",
        });
        return;
      }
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
    openRuleAlgorithmDialog() {
      this.ruleAlgorithmDialogCfg.visible = true;
      this.ruleAlgorithmDialogCfg.ruleId = this.form.id;
    },
    closeRuleAlgorithmDialog() {
      this.ruleAlgorithmDialogCfg = getRuleAlgorithmDialogCfg();
    },
    // 更新算法脚本
    updateScript(args = {}) {
      // 保存当前未保存状态
      const currentUnsave = this.unsave;
      const { ruleData } = args;
      const { ruleScript } = ruleData;
      this.form.ruleScript = ruleScript;

      this.$nextTick(() => {
        // 恢复未保存状态，防止对算法脚本的修改影响未保存状态
        this.unsave = currentUnsave;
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
    changeUnsaveTrue() {
      this.unsave = true;
    },
  },
};
