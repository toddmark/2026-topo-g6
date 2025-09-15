import { cloneDeep, debounce } from "lodash";
import northInterfaceService from "@/api/dev/northInterfaceService";
import metricsService from "@/api/monitor/metricsService.js";
import ipPicker from "@/app/components/ip-picker/index.vue";
import { getArray, splitString, getObject, joinArray, tryParse } from "@/utils";
import { levelOrderTraversal } from "@/utils/tree";
import { getForm, extractForm, getDefaultIndicatorDialog } from "./utils";
import {
  MQTT,
  IOM,
  typeOpts,
  methodOpts,
  methodMap,
  getDefaultForm,
  getRules,
  ENUM,
} from "./utils/config";

export default {
  name: "NorthInterfaceDetail",
  components: { ipPicker },
  data() {
    return {
      form: getDefaultForm(),
      rules: getRules(),
      typeOpts,
      methodOpts,
      methodMap,
      currentTab: ENUM.resource,
      ENUM,
      resourceTree: [],
      resourceTreeLevel: 1,
      indicatorDialog: getDefaultIndicatorDialog(),
      MQTT,
      IOM,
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
    ifDetailMode() {
      // 是否是详情只读模式
      return this.routeName.includes("Detail");
    },
    ifSystemFlag() {
      return this.form.flag === "0";
    },
    methods() {
      const methods = [];
      const { resourceEnable, performanceEnable, alarmEnable ,stateEnable} = this.form;

      if (resourceEnable) {
        // IOM不显示资源tab
        if (!this.isTypeIOM) {
          methods.push({
            label: "资源",
            value: this.ENUM.resource,
          });
        }
      }

      if (performanceEnable) {
        methods.push({
          label: "性能",
          value: this.ENUM.performance,
        });
      }

      if (alarmEnable) {
        methods.push({
          label: "告警",
          value: this.ENUM.alarm,
        });
      }

      if (stateEnable) {
        methods.push({
          label: "通断",
          value: this.ENUM.state,
        });
      }

      return methods;
    },
    ifShowUname() {
      return [this.MQTT, this.IOM].includes(this.form.type);
    },
    ifShowPwd() {
      return [this.MQTT, this.IOM].includes(this.form.type);
    },
    isTypeIOM() {
      return this.form.type === IOM;
    },
    alarmSyncEnableDisabled() {
      return this.isTypeIOM;
    },
    alarmStatusDisabled() {
      return this.isTypeIOM;
    },
    alarmStatusDiabledEnumValues() {
      const disabledValues = [];

      if (this.ifAddMode) {
        disabledValues.push("ALARM");
      }

      return disabledValues;
    },
  },
  watch: {
    "form.label": {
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
  mounted() {
    this.form.id = this.$route.params.id;

    this.init().then(() => {
      this.ifEditMode && this.$watchPropsChange(["form", "resourceTree"]);
    });
  },
  methods: {
    init() {
      return new Promise((resolve, reject) => {
        const { id } = this.form;
        const ps = [];

        if (id) {
          const p1 = this.getInfo();
          ps.push(p1);
        }

        Promise.allSettled(ps).then(() => {
          resolve();
          this.getResourceTree();
        }, reject);
      });
    },
    getInfo() {
      const { id } = this.form;
      return northInterfaceService.queryOutboundDetail(id).then((res) => {
        if (res.status === 200) {
          const data = getObject(res.data);
          this.form = getForm(data);

          if (this.methods[0]) {
            this.currentTab = this.methods[0].value;
          }
        } else {
          this.$errorTip(res.message);
        }
      });
    },
    getResourceTree() {
      const rt = "Resource";
      const resourceTree = this.__getMetaClass(rt).children;
      let resourceTreeLevel = 0;
      const performanceConfig = tryParse(this.form.performanceConfig, []);
      const resourceClass = splitString({ data: this.form.resourceClass });
      const metaClass2Indicators = performanceConfig.reduce((map, config) => {
        const { metaClass, indicators } = config;
        map[metaClass] = { indicators: getArray(indicators) };
        return map;
      }, {});

      this.resourceTree = levelOrderTraversal({
        root: resourceTree,
        cb({ node, level }) {
          resourceTreeLevel = Math.max(resourceTreeLevel, level);
          const indicators = metaClass2Indicators[node.name]?.indicators || [];
          node._indicators = indicators;
        },
      });
      this.resourceTreeLevel = resourceTreeLevel;

      this.$nextTick(() => {
        this.$refs.resourceTree?.setCheckedKeys(resourceClass);
      });
    },
    goback() {
      this.$backPage({ to: { name: "northInterface" }, close: true });
    },
    goEdit() {
      this.$toPage(
        {
          name: "northInterfaceEdit",
          params: {
            id: this.form.id,
          },
        },
        true
      );
    },
    goAdd() {
      this.$toPage({
        name: "northInterfaceAdd",
      });
    },
    save() {
      this.$refs.form.validate(async (valid) => {
        if (valid) {
          const { ifAddMode, resourceTree } = this;
          // 新增、编辑使用不同方法
          const request = ifAddMode
            ? northInterfaceService.addOutbound
            : northInterfaceService.editOutbound;

          const form = extractForm({
            form: this.form,
            resourceTree,
          });

          request(form).then((res) => {
            if (res.status === 200) {
              this.$message({
                message: "保存成功",
                type: "success",
              });
              // 新增成功后，跳转至编辑页
              if (ifAddMode) {
                this.$toPage(
                  {
                    name: "northInterfaceEdit",
                    params: {
                      id: res.data,
                    },
                  },
                  true
                );
              } else {
                // 编辑成功后重新请求当前页数据
                this.init().then(() => {
                  this.unsave = false;
                });
              }
            } else {
              this.$errorTip(res.message);
            }
          });
        } else {
          return false;
        }
      });
    },
    isShowIndicator(args = {}) {
      const { node } = args;
      const { checked: isCheck } = node;
      const isNotIomType = !this.isTypeIOM;

      return isCheck && this.form.performanceEnable && isNotIomType;
    },
    renderResourceContent(h, { node, data, store }) {
      return (
        <span class="custom-tree-node">
          <span
            class="node-label"
            style={
              "width:" +
              (114 + (this.resourceTreeLevel - node.level) * 24) +
              "px"
            }
          >
            {node.label}
          </span>
          {this.isShowIndicator({ node }) && (
            <span class="node-btns">
              <hite-button onClick={() => this.openIndicatorDialog(data)}>
                指标配置（已选{data._indicators.length}个）
              </hite-button>
            </span>
          )}
        </span>
      );
    },
    checkResourceNode() {
      const checkedResourceNodes = this.$refs.resourceTree.getCheckedNodes();
      this.form.resourceClass = joinArray({
        data: checkedResourceNodes.map((item) => item.name),
      });
    },
    chooseAll(type) {
      if (type === "indicator") {
        if (this.indicatorDialog.form._checkAllIndicators) {
          this.indicatorDialog.form._indicators =
            this.indicatorDialog.indicatorOptions.map((item) => item.value);
        } else {
          this.indicatorDialog.form._indicators = [];
        }
      }
    },
    checkIndicator() {
      const _checkAllIndicators =
        this.indicatorDialog.form._indicators.length ===
        this.indicatorDialog.indicatorOptions.length;
      this.indicatorDialog.form._checkAllIndicators = _checkAllIndicators;
      this.indicatorDialog = { ...this.indicatorDialog };
    },
    queryIndicatorOptions(data) {
      const config = { filters: [], pageNum: 1, pageSize: 10000 };
      config.selectClass = data.name;

      return metricsService.queryMetricsList(config).then((res) => {
        if (res.status == 200) {
          this.indicatorDialog.indicatorOptions = res.data.rows.map((r) => ({
            value: r.name,
            label: "[" + r.name + "][" + r.label + "]",
          }));
          this.indicatorDialog.form._checkAllIndicators =
            this.indicatorDialog.form._indicators.length ===
            this.indicatorDialog.indicatorOptions.length;
        } else {
          this.$errorTip(res.message);
        }
      });
    },
    openIndicatorDialog(data) {
      this.indicatorDialog.visible = true;
      this.indicatorDialog.loading = true;
      this.indicatorDialog.form = cloneDeep(data);
      this.indicatorDialog.form._origin = data;

      const promiseList = [];
      promiseList.push(this.queryIndicatorOptions(data));
      Promise.all(promiseList).finally(() => {
        this.indicatorDialog.loading = false;
      });
    },
    closeIndicatorDialog() {
      this.indicatorDialog = getDefaultIndicatorDialog();
      this.$refs.indicatorDialogForm.resetFields();
    },
    updateIndicator() {
      this.$refs.indicatorDialogForm.validate(async (valid) => {
        if (!valid) return;
        const { _indicators } = this.indicatorDialog.form;
        const { _origin: currentNode } = this.indicatorDialog.form;

        currentNode._indicators = _indicators;
        this.refreshResourceTree();
        this.closeIndicatorDialog();
      });
    },
    refreshResourceTree() {
      const checkedKeys = this.$refs.resourceTree.getCheckedKeys();
      // 触发dom更新，渲染测试结果
      this.resourceTree = [...this.resourceTree];
      this.$nextTick(() => {
        this.$refs.resourceTree?.setCheckedKeys(checkedKeys);
      });
    },
    handleEnableChange(value, checked) {
      // 选中
      if (checked) {
        this.currentTab = value;
        // 处理性能参数
        this.handlePerfParams();
        // 处理告警参数
        this.handleAlarmParams();
        // 处理通断参数
        this.handleStateParams();
      } else {
        // 取消选中
        if (this.currentTab === value) {
          // 选中第一个
          if (this.methods[0]) {
            this.currentTab = this.methods[0].value;
          } else {
            // 默认选中资源
            this.currentTab = ENUM.resource;
          }
        }
      }
    },
    // 处理性能参数
    handlePerfParams() {
      // iom类型：
      if (this.isTypeIOM) {
        // 性能默认选中，但是不显示指标配置,不显示实时发送且为false
        this.form.performanceEnable = true;
        // 层序遍历，去除指标
        levelOrderTraversal({
          root: this.resourceTree,
          cb({ node }) {
            node._indicators = [];
          },
        });
      }
    },
    // 处理告警参数
    handleAlarmParams() {
      // iom类型：
      if (this.isTypeIOM) {
        // 告警默认选中
        this.form.alarmEnable = true;
        // 实时发送选中
        this.form.alarmSyncEnable = true;
        // 告警状态，选择告警，且告警状态disabled
        this.form._alarmStatus = ["ALARM"];
        this.$nextTick(() => {
          // 告警类型默认选中全部
          this.$refs.alarmTypeSelect[0].selectAll();
        });
      }
    },
    // 处理通断参数
    handleStateParams() {
      // iom类型：
      if (this.isTypeIOM) {
        // 告警默认选中
        this.form.stateEnable = false;
        // 实时发送选中
        this.form.stateSyncEnable = false;
      }
    },
    handleTypeChange() {
      if (!this.ifShowUname) {
        this.form.userName = "";
      }

      if (!this.ifShowPwd) {
        this.form.password = "";
      }

      this.$nextTick(() => {
        // 处理性能参数
        this.handlePerfParams();
        // 处理告警参数
        this.handleAlarmParams();
        // 处理通断参数
        this.handleStateParams();
        // 切换类型后，默认选中第一个tab
        this.currentTab = this.methods[0].value;
      });
    },
  },
};
