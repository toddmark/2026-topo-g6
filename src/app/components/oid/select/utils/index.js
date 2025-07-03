import { copySampleArray } from "@/utils/index";

export const filterOptions = (args = {}) => {
  const { options = [], queryString = "" } = args;
  return options.filter((item) => {
    return (
      item.label.indexOf(queryString) !== -1 ||
      item.value.indexOf(queryString) !== -1
    );
  });
};

export const initOidOptions = (args = {}) => {
  const { vm } = args;
  const options = copySampleArray(vm.__getEnum("commonly_used_oid")?.options);

  return options.map((item) => {
    return {
      ...item,
      oid: item.value,
      value: `${item.value}(${item.label})`,
    };
  });
};
