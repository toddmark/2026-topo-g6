export const getTableConfig = ({ vm }) => {
  const tableConfig = {
    selectMode: "multi",
    columns: [
      {
        name: "operate",
        label: "脚本名称",
        width: 200,
        type: "router",
        router: { name: "securityControlScriptDetail", params: "id" },
      },
      { name: "configName", label: "规则标识", width: 100 },
    ],
    operation: {
      actions: [
        { name: "edit", label: "编辑", icon: "edit", act: vm.goEdit },
        {
          name: "del",
          label: "删除",
          icon: "delete",
          act: vm.singleDel,
        },
      ],
    },
    sort: { column: "updatedTime", order: "desc" },
  };

  return tableConfig;
};
