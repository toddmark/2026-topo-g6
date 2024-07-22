export const getResourceDialog = () => {
  const resourceDialog = {
    show: false,
    loading: false,
    selectedResourceIds: [],
    config: {
      selectMode: "multi",
      columns: [],
      sort: { column: "updatedTime", order: "desc" },
    },
    page: [],
  };

  return resourceDialog;
};
