export const getConfigFileDialog = () => {
  const configFileDialog = {
    show: false,
    loading: false,
    fileContent: [],
  };

  return configFileDialog;
};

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
