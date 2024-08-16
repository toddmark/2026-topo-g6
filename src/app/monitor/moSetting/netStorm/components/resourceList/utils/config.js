export const getResourceTableConfig = ({ vm }) => {
  const tableConfig = {
    selectMode: "multi",
    propHeight: "100%",
    rowKey: "resourceId",
    columns: [
      { name: "arrow", label: "", type: "expand", sortable: false, width: 50 },
      {
        name: "resourceLabel",
        label: "资源名称",
        width: 140,
        widthFixed: true,
      },
      {
        name: "resourceIp",
        label: "管理IP",
        width: 140,
        widthFixed: true,
      },
      {
        name: "portLabel",
        label: "端口",
        width: 300,
        type: "template",
        sortable: false,
      },
      {
        name: "portVlan",
        label: "Vlan",
        width: 100,
        type: "template",
        sortable: false,
      },
    ],
  };

  if (!vm.readonly) {
    tableConfig.operation = {
      width: 80,
      actions: [
        {
          label: "删除",
          icon: "delete",
          act: vm.singleDeleteResource,
        },
      ],
    };
  }

  return tableConfig;
};
