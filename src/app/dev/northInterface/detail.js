import { cloneDeep, debounce } from "lodash";
import northInterfaceService from "@/api/dev/northInterfaceService";
import metricsService from "@/api/monitor/metricsService.js";
import ipPicker from "@/app/components/ip-picker/index.vue";
import { getArray, splitString, getObject, joinArray, tryParse } from "@/utils";
import { levelOrderTraversal } from "@/utils/tree";
import { getForm, extractForm, getDefaultIndicatorDialog } from "./utils";
import {
  MQTT,
  OPCDA,
  getTypeOpts,
  methodOpts,
  methodMap,
  getDefaultForm,
  getRules,
  ENUM,
  getDefaultPerfData,
  getDefaultAlarmData,
  getDefaultStateData,
} from "./utils/config";
import { queryIsWin } from "./utils/request";

export default {
  name: "NorthInterfaceDetail",
  components: { ipPicker },
  data() {
    return {
      form: getDefaultForm(),
      rules: getRules(),
      typeOpts: getTypeOpts(),
      methodOpts,
      methodMap,
      currentTab: ENUM.resource,
      ENUM,
      resourceTree: [],
      resourceTreeLevel: 1,
      indicatorDialog: getDefaultIndicatorDialog(),
      saving: false, // 是否正在保存
      MQTT,
      OPCDA,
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
        methods.push({
          label: "资源",
          value: this.ENUM.resource,
        });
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
    ifShowPort() {
      return ![this.OPCDA].includes(this.form.type);
    },
    ifShowUname() {
      return [this.MQTT, this.OPCDA].includes(this.form.type);
    },
    ifShowPwd() {
      return [this.MQTT, this.OPCDA].includes(this.form.type);
    },
    ifShowProgId() {
      return [this.OPCDA].includes(this.form.type);
    },
    ifShowClsId() {
      return [this.OPCDA].includes(this.form.type);
    },
    ifShowOpcdaTip() {
      return this.OPCDA === this.form.type;
    },
    resourceTopicDisabled() {
      return this.OPCDA === this.form.type;
    },
    performanceTopicDisabled() {
      return this.OPCDA === this.form.type;
    },
    alarmTopicDisabled() {
      return this.OPCDA === this.form.type;
    },
    stateTopicDisabled() {
      return this.OPCDA === this.form.type;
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
  created() {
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

        ps.push(this.getIsWin());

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
        } else {
          this.$errorTip(res.message);
        }
      });
    },
    async getIsWin() {
      const { success, data, message } = await queryIsWin();

      if (success) {
        this.typeOpts = getTypeOpts({ isWin: data });
      } else {
        this.$errorTip(message);
      }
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
        this.$refs.resourceTree.setCheckedKeys(resourceClass);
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

          this.saving = true;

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
                this.getInfo().then(() => this.getResourceTree());
              }
            } else {
              this.$errorTip(res.message);
            }
          })
          .finally(() => {
            this.saving = false;
          });
        } else {
          return false;
        }
      });
    },
    renderResourceContent(h, { node, data, store }) {
      const isCheck = node.checked;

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
          {isCheck && this.form.performanceEnable && (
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
        this.$refs.resourceTree.setCheckedKeys(checkedKeys);
      });
    },
    handleEnableChange(value, checked) {
      if (checked) {
        this.currentTab = value;
      } else {
        if (this.currentTab === value) {
          this.currentTab = this.methods[0].value;
        }
      }

      if (checked) {
        // 当前选中告警
        if (this.ENUM.alarm === value) {
          this.form = {
            ...this.form,
            ...getDefaultAlarmData(),
          };
        } else if (this.ENUM.performance === value) {
          this.form = {
            ...this.form,
            ...getDefaultPerfData(),
          };
        } else if (this.ENUM.state === value) {
          this.form = {
            ...this.form,
            ...getDefaultStateData(),
          };
        }
      }
    },
    handleTypeChange() {
      if (!this.ifShowUname) {
        this.form.userName = "";
      }

      if (!this.ifShowPwd) {
        this.form.password = "";
      }

      if (this.form.type === this.OPCDA) {
        this.form.resourceTopic = "resource";
        this.form.performanceTopic = "performance";
        this.form.alarmTopic = "alarm";
        this.form.stateTopic = "state";
      }
    },
  },
};
