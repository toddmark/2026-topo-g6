export const tableConfig = (() => ({
  selectMode: "multi",
  height: 600,
  propHeight: 600,
  columns: [
    {
      name: "label",
      label: "资源名称",
      width: 150,
      sortable: false,
    },
    {
      name: "ip",
      label: "管理IP",
      type: "IP",
      width: 150,
      sortable: false,
    },
    {
      name: "metaClass",
      label: "资源类型",
      width: 120,
      type: "meta",
      sortable: false,
    },
    {
      name: "monitorState",
      label: "管理状态",
      type: "template",
      enum: "monitor_state",
      width: 100,
      widthFixed: true,
      sortable: false,
    },
    {
      name: "workingState",
      label: "运行状态",
      type: "template",
      enum: "monitor_working_state",
      width: 100,
      widthFixed: true,
      search: true,
      sortable: false,
    },
    {
      name: "description",
      label: "描述",
      width: 200,
      sortable: false,
    },
  ],
  operation: {
    width: 80,
    actions: [
      {
        name: "del",
        label: "删除",
        icon: "delete",
        act: null, // 将在组件中绑定具体方法
      },
    ],
  },
  sort: { column: "updatedTime", order: "desc" },
}))();

export const resourceTableConfig = (() => ({
  selectMode: "multi",
  height: 600,
  columns: [
    {
      name: "label",
      label: "资源名称",
      width: 150,
    },
    {
      name: "ip",
      label: "管理IP",
      type: "IP",
      width: 150,
    },
    {
      name: "metaClass",
      label: "资源类型",
      width: 120,
      type: "meta",
    },
    {
      name: "monitorState",
      label: "管理状态",
      type: "template",
      enum: "monitor_state",
      width: 100,
      widthFixed: true,
    },
    {
      name: "workingState",
      label: "运行状态",
      type: "template",
      enum: "monitor_working_state",
      width: 100,
      widthFixed: true,
      search: true,
    },
    {
      name: "description",
      label: "描述",
      width: 200,
    },
  ],
  sort: { column: "updatedTime", order: "desc" },
}))();
