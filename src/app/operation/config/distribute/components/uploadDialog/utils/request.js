import fileService from "@/api/file/fileService.js";

export const upload = async (file, fileCategory) => {
  const result = { success: false, fileCode: "", message: "", res: null };
  const formData = new FormData();
  formData.append("file", file);

  try {
    const res = await fileService.upload(formData, fileCategory);

    if (res.status == 200) {
      result.success = true;
      result.fileCode = res.data;
    } else {
      this.$errorTip(res.message);
    }
  } catch (err) {
    console.error(err);
    result.message = err;
    return result;
  }

  return result;
};
