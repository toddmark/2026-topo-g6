export const getTableConfig = (args = {}) => {
  const { vm } = args;

  return {
    height: 600,
    selectMode: false,
    columns: [
      {
        label: "资源名称",
        name: "label",
        width: 150,
      },
      {
        label: "管理IP",
        name: "ip",
        width: 150,
      },
      {
        name: "_linksCount",
        label: "关联链路",
        width: 150,
      },
      {
        name: "_queryLinksStatus",
        label: "关联链路查询状态",
        type: "template",
        width: 150,
      },
      {
        name: "_nodeStatus",
        label: "节点转换状态",
        type: "template",
        width: 150,
      },
      {
        name: "_linksStatus",
        label: "关联链路转换状态",
        type: "template",
        width: 150,
      },
    ],
    operation: {
      actions: [
        {
          name: "exportLinks",
          label: "导出关联链路",
          icon: "download",
          act: vm.exportLinks,
          validate: (row) => {
            return row._links && row._links.length > 0;
          },
        },
      ],
    },
  };
};

export const getProcessCfg = () => {
  return {
    loading: false,
    text: "切换类型执行中",
    textDot: "true",
    progress: { percentage: 0 },
  };
};
