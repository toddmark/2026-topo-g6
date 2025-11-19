export const getTableConfig = () => {
  return {
    selectMode: "multi",
    columns: [
      {
        name: "label",
        label: "角色",
        width: 20,
        type: "router",
        router: { name: "roleInfo", params: "id" },
      },
      { name: "description", label: "描述", width: 20, sortable: false },
      {
        name: "flag",
        label: "标记",
        type: "enum",
        enum: "system_flag",
        width: 80,
        widthFixed: true,
      },
      { name: "type", label: "权限模板", type: "template", width: 100, widthFixed: true },
      {
        name: "updatedTime",
        label: "更新时间",
        type: Date,
        width: 180,
        widthFixed: true,
      },
    ],
    sort: { column: "updatedTime", order: "desc" },
    total: 0,
  };
};
