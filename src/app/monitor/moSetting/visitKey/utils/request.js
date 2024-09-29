import credentialService from "@/api/monitor/credentialService";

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
