import { cloneDeep } from "lodash";
import northInterfaceService from "@/api/dev/northInterfaceService";
import metricsService from "@/api/monitor/metricsService.js";
import ipPicker from "@/app/components/ip-picker/index.vue";
import { getArray, splitString, getObject, joinArray, tryParse } from "@/utils";
import { levelOrderTraversal } from "@/utils/tree";
import { getForm, extractForm, getDefaultIndicatorDialog } from "./utils";
import {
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
    };
  },
  computed: {
    ifAddMode() {
      // 是否是新增模式
      return this.$route.name.includes("Add");
    },
    ifEditMode() {
      // 是否是编辑模式
      return this.$route.name.includes("Edit");
    },
    ifDetailMode() {
      // 是否是详情只读模式
      return this.$route.name.includes("Detail");
    },
    ifSystemFlag() {
      return this.form.flag === "0";
    },
    methods() {
      const methods = [];
      const { resourceEnable, performanceEnable, alarmEnable } = this.form;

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

      return methods;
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
      const back2List = () => {
        this.$toPage(
          {
            name: "northInterface",
          },
          true
        );
      };
      if (this.unsave) {
        this.$hiteConfirm("有数据未保存，要返回吗?", "提示", {
          confirmButtonText: "继续",
          cancelButtonText: "取消",
          type: "warning",
        })
          .then(back2List)
          .catch(() => {
            this.$message({
              type: "info",
              message: "已取消操作",
            });
          });
      } else {
        back2List();
      }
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
                this.getInfo().then(() => {
                  this.$nextTick(() => {
                    this.unsave = false;
                  });
                });
              }
            } else {
              this.$errorTip(res.message);
            }
          });
        } else {
          this.$message({
            type: "warning",
            message: "存在必填项未填写",
          });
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
      this.unsave = true;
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
        this.closeIndicatorDialog();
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
    },
  },
};
