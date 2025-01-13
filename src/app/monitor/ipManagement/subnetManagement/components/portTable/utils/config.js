import utils from "@/utils/utils";
const { uuid } = utils;

export const getNewItem = () => {
  return {
    id: uuid(),
    port: 1,
    desc: "",
    flag: "1",
  };
};

export const getTableCfg = (params) => {
  const { vm } = params;

  return {
    selectMode: false,
    height: 600,
    columns: [
      {
        label: "端口",
        name: "port",
        width: 150,
        sortable: false,
        type: "template",
      },
      {
        label: "端口描述",
        name: "desc",
        width: 200,
        sortable: false,
      },
    ],
    operation: {
      width: 80,
      actions: [
        {
          label: "删除",
          icon: "delete",
          act: vm.singleDel,
          validate: (row) => {
            return vm.tableData.length !== 1;
          },
        },
      ],
    },
  };
};
