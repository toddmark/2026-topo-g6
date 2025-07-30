export const getSltTbDlgCfg = () => {
  return {
    visible: false,
    loading: false,
    title: "归档下载",
    width: "560px",
    tableConfig: {
      selectMode: "multi",
      height: 500,
      rowKey: "id",
      columns: [
        {
          label: "名称",
          name: "fileName",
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
