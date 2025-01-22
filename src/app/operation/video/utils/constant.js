import store from "@/store/index";

export const getTableConfig = (config = {}) => {
  const { vueComp } = config;

  const tableConfig = {
    selectMode: "multi",
    refresh: {
      topics: 'camera_inspect_rule'
    },
    columns: [
      {
        name: "ruleName",
        label: "规则名称",
        type: "router",
        router: { name: "videoRuleDetail", params: "id" },
      },
      {
        name: "status",
        label: "执行状态",
        type: "template",
        options: [
          { value: 0, label: "执行失败" },
          { value: 1, label: "未执行" },
          { value: 2, label: "执行中" },
        ],
        width: 120,
        widthFixed: true,
      },
      { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true },
      { name: "description", label: "描述" },
    ],
    operation: {
      width: 120,
      actions: [
        {
          name: "execute",
          label: "执行",
          icon: "&#xe630;",
          permission: "video:rule:exec",
          act: vueComp.popExecute,
          validate: (row) => {
            return row.status !== 2; //非执行中
          },
        },
        {
          name: "edit",
          label: "编辑",
          icon: "edit",
          permission: "video:rule:edit",
          act: vueComp.editRule,
          validate: (row) => {
            return row.status !== 2 && row.flag === "1"; //非执行中 且 自定义
          },
        },
        {
          name: "del",
          label: "删除",
          icon: "delete",
          permission: "video:rule:del",
          act: vueComp.delRule,
          validate: (row) => {
            return row.status !== 2 && row.flag === "1"; //非执行中 且 自定义
          },
        },
      ],
    },
    sort: { column: "updatedTime", order: "desc" },
  };

  return tableConfig;
};

export const getVideoReportStyle = () => {
  const globalCfg = store.state.app.config;
  const videoRuleConfig = globalCfg.video.config.videoRule;

  return [
    {
      label: "标题",
      value: videoRuleConfig.title,
      enable: true,
      sort: 0,
    },
    {
      label: "单位",
      value: "",
      enable: false,
      sort: 1,
    },
    {
      label: "水印",
      value: videoRuleConfig.watermark,
      enable: !!videoRuleConfig.watermark,
      sort: 2,
    },
    {
      label: "技术支持",
      value: videoRuleConfig.hotline,
      enable: !!videoRuleConfig.hotline,
      sort: 3,
    },
    {
      label: "报告出品",
      value: videoRuleConfig.company,
      enable: !!videoRuleConfig.company,
      sort: 4,
    },
    {
      label: "二维码",
      value: videoRuleConfig.qrcode,
      enable: !!videoRuleConfig.qrcode,
      sort: 5,
    },
  ]
};

export const getDefaultForm = ({ vueIns }) => {
  return {
    ruleName: "",
    description: "",
    resourceConf: {
      resourceType: "all",
      resourceIdList: [],
      ipList: [],
    },
    inspectStrategy: vueIns.$store.getters.dictionaryInfo.video_inspect_strategy.options.filter(option => option.value !== 'unknown').map((item) => item.value),
    inspectThreshold: {},
    flag: "1",
    styleConfig: getVideoReportStyle(),
  };
};

const hasResource = ({ form }) => {
  return (
    form.resourceConf.resourceType !== "custom" ||
    (form.resourceConf.resourceIdList && form.resourceConf.resourceIdList.length) ||
    (form.resourceConf.ipList && form.resourceConf.ipList.length)
  );
};

const checkResource = ({ vueIns, callback }) => {
  return new Promise((resolve) => {
    const { form } = vueIns;

    if (!hasResource({ form })) {
      callback(new Error("资源名称与管理IP不能同时为空"));
    } else {
      callback();
      resolve();
    }
  });
};

export const getRules = ({ vueIns }) => {
  return {
    ruleName: [{ required: true, message: "不能为空", trigger: "blur" }],
    inspectStrategy: [{ required: true, message: "不能为空", trigger: "change" }],
    'resourceConf.resourceIdList': [
      {
        validator: (rule, value, callback) =>
          checkResource({ vueIns, callback }).then(() =>
            vueIns.$refs.form.clearValidate("resourceConf.ipList")
          ),
        trigger: "change",
      },
    ],
    'resourceConf.ipList': [
      {
        validator: (rule, value, callback) =>
          checkResource({ vueIns, callback }).then(() =>
            vueIns.$refs.form.clearValidate("resourceConf.resourceIdList")
          ),
        trigger: "change",
      },
    ],
  };
};
