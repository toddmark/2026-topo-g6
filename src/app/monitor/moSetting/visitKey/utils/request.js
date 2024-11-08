import credentialService from "@/api/monitor/credentialService";
import { getObject } from "@/utils/index";

export const importExcel = async ({ file }) => {
  const result = { result: false, res: null, message: "" };

  const formData = new FormData();
  formData.append("file", file);

  try {
    const res = await credentialService.importExcel(formData);

    if (res.status === 200) {
      result.result = true;
    }

    result.res = res;
    result.message = res.message;
  } catch (err) {
    console.error(err);
    result.message = `导入失败：${err}`;
  }

  return result;
};

export const getData = async ({ name, vm }) => {
  const result = { res: null, form: {}, properties: [] };

  try {
    const res = await credentialService.get(name);
    result.res = res;

    if (res.status === 200) {
      result.form = getObject(res.data);
      const sto = vm.__getMetaClass(result.form.resourceClass);
      result.properties.splice(0, result.properties.length);
      for (var key in sto.properties) {
        result.properties.push({
          label: sto.properties[key].label,
          value: sto.properties[key].name,
        });
      }
    } else {
      vm.$errorTip(res.message);
    }
  } catch (err) {
    console.error(err);
  }

  return result;
};

export const save = async ({ data, name }) => {
  const result = { result: false, res: null, message: "" };

  const requestMethod =
    data.id == null
      ? credentialService.create
      : credentialService.update.bind(credentialService, name);

  try {
    const res = await requestMethod(data);

    result.result = res.status === 200;
    result.res = res;
    result.message = res.message;
  } catch (err) {
    console.error(err);
  }

  return result;
};
