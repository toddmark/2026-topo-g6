import meta from "@/utils/meta.js";

const getDefaultColumns = () => {
  const defaultColumns = [
    { name: "label", label: "资源名称", width: 200 },
    { name: "ip", label: "管理IP", width: 150, type: "IP", widthFixed: true },
    {
      name: "monitorTemplate",
      label: "监控规则",
      type: "template",
      width: 150,
      search: false,
    },
    {
      name: "opera",
      label: "操作",
      type: "template",
      sortable: false,
      search: false,
      width: 80,
      widthFixed: true,
    },
  ];

  return defaultColumns;
};

const getLinkColumns = () => {
  const linkColumns = [
    { name: "label", label: "资源名称" },
    {
      name: "fromIp",
      label: "起点IP",
      width: 150,
      type: "ip",
      widthFixed: true,
      sortable: false,
      search: true,
    },
    {
      name: "fromPortName",
      label: "起点端口",
      width: 150,
      sortable: false,
      search: false,
    },
    {
      name: "toIp",
      label: "终点IP",
      width: 150,
      type: "ip",
      widthFixed: true,
      sortable: false,
      search: true,
    },
    {
      name: "toPortName",
      label: "终点端口",
      width: 150,
      sortable: false,
      search: false,
    },
    {
      name: "monitorTemplate",
      label: "监控规则",
      type: "template",
      width: 150,
      search: false,
    },
    {
      name: "opera",
      label: "操作",
      type: "template",
      sortable: false,
      search: false,
      width: 80,
      widthFixed: true,
    },
  ];

  return linkColumns;
};

export const getMonacoEditorConfig = () => {
  return {
    visible: false,
    title: "",
    text: "",
  };
};

export const getTableColumns = (metaClass) => {
  if (meta.is(metaClass, "Link") || meta.is(metaClass, "PhysicalLink")) {
    return getLinkColumns();
  } else {
    return getDefaultColumns();
  }
};

export const getResourceDialogCfg = () => {
  return {
    visible: false,
  };
};
