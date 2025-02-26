export const getTableConfig = () => {
  return {
    selectMode: "multi",
    height: 600,
    refresh: {
      topics: "monitor_credential",
    },
    columns: [
      {
        name: "name",
        label: "凭据标识",
        width: 100,
        type: "router",
        router: { name: "visitKeyDetail", params: "name" },
      },
      {
        name: "protocol",
        label: "协议类型",
        type: "enum",
        enum: "monitor_credential_protocol",
        width: 120,
        widthFixed: true,
      },
      {
        name: "resourceClass",
        label: "资源类型",
        type: "meta",
        width: 150,
        widthFixed: true,
      },
      {
        name: "conditions",
        label: "IP范围",
        type: "template",
        width: 100,
        sortable: false,
      },
      {
        name: "flag",
        label: "标记",
        type: "enum",
        enum: "system_flag",
        width: 80,
        widthFixed: true,
      },
    ],
    sort: { column: "updatedTime", order: "desc" },
  };
};
