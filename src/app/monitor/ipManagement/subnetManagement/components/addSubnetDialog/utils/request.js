import ipManagementService from "@/api/monitor/ipManagementService.js";
import formService from "@/api/form/formService.js";
import formDataService from "@/api/form/formDataService.js";

const initObjectValue = (object, elements) => {
  if (elements && elements.length > 0) {
    elements.forEach((ele) => {
      if (
        ele.property != null &&
        ele.property !== "" &&
        ele.property != "metaClass"
      ) {
        object[ele.property] = null;
      }
      initObjectValue(object, ele.children);
    });
  }
};

export const getForm = async (params = {}) => {
  const { vm } = params;
  const formName = "config_subnet";
  const metaClass = "Subnet";
  const result = {
    form: {},
    object: { metaClass },
    res: null,
    formName,
  };

  try {
    const res = await formService.get(formName);

    if (res.status == 200) {
      result.form = res.data;
      initObjectValue(result.object, result.form.elements);
    } else {
      vm.$errorTip("加载表单失败:" + res.message);
    }

    result.res = res;
  } catch (err) {
    console.error(err);
    vm.$errorTip(err);
  }

  return result;
};

export const save = async (params = {}) => {
  const { vm, object } = params;
  const result = { res: null, result: false };

  try {
    const res = await ipManagementService.addSubnet(object);

    if (res.status == 200) {
      vm.$success("新增成功");
      result.result = true;
    } else {
      vm.$errorTip("新增失败:" + res.message);
    }

    result.res = res;
  } catch (err) {
    console.error(err);
    vm.$errorTip(err);
  }

  return result;
};
