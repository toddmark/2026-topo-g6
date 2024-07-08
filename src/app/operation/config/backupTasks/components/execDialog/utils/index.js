export const getPercentageFromResourceList = (params = {}) => {
  const { resourceList, vm } = params;
  const hasResultCount = resourceList.reduce((hasResultCount, resource) => {
    if (resource._ifHasResult) hasResultCount++;
    return hasResultCount;
  }, 0);

  const percentage = Number(
    vm.__toFixed({
      value: (hasResultCount / resourceList.length) * 100,
      fixed: 0,
    })
  );

  return percentage;
};

export const getProgressData = () => {
  return {
    loading: false,
    percentage: 0,
  };
};
