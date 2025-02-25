import utils from "@/utils/utils";
const { uuid } = utils;

export const getNewItem = () => {
  return {
    _id: uuid(),
    value: 80,
    description: "",
    flag: "1",
  };
};

export const getTableCfg = (params) => {
  const { vm } = params;

  return {
    selectMode: false,
    height: 600,
    rowKey: "_id",
    columns: [
      {
        label: "端口",
        name: "value",
        width: 150,
        sortable: false,
        type: "template",
      },
      {
        label: "端口描述",
        name: "description",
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

export const getPort2Desc = ({ list }) => {
  const port2Desc = list.reduce((map, item) => {
    const { value, description } = item;
    map.set(value, description);
    return map;
  }, new Map());

  return port2Desc;
};

export const getSltTbDlgCfg = () => {
  return {
    visible: false,
    title: "选择端口",
    tableConfig: {
      selectMode: "multi",
      height: 500,
      rowKey: "_id",
      columns: [
        {
          label: "端口",
          name: "value",
          width: 150,
          sortable: false,
        },
        {
          label: "端口描述",
          name: "description",
          width: 200,
          sortable: false,
        },
      ],
    },
    tableOptions: {
      searchBar: false,
      immediate: false,
    },
    page: [],
  };
};
