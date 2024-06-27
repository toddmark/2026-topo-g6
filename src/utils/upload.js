import Vue from "vue";
import utils from "@/utils/utils";
import iconService from "@/api/icon/iconService.js";
import { ERROR } from "dropzone";
const defaultAccept = [".svg", ".png", ".jpg", ".jpeg"];
const PER_MB_BYTES = 1048576; // 1024 * 1024
const TEN_MB_BYTES = 10485760;

export const upload = (params = {}) => {
  const {
    file,
    category,
    acceptList = [...defaultAccept],
    limitBytes = TEN_MB_BYTES,
    autoCommit = true,
  } = params;

  if (file) {
    const ifAcceptFileType = acceptList.some((suffix) =>
      utils.endsWith(file.name, suffix)
    );

    if (!ifAcceptFileType) {
      Vue.prototype.$message({
        customClass: "el-message-upload-file--warning",
        message: "文件格式不正确，请重新上传！",
        type: "warning",
      });
      return;
    }

    const mb = file.size / PER_MB_BYTES;
    const limitMb = limitBytes / PER_MB_BYTES;

    if (mb > limitMb) {
      Vue.prototype.$message({
        customClass: "el-message-upload-file--warning",
        message: `文件不能超过${limitMb}M，请重新上传！`,
        type: "warning",
      });
      return;
    }

    const formData = new FormData();

    formData.append("file", file);

    return iconService.upload(formData, category, autoCommit).then((res) => {
      if (res.status == 200) {
        return res.data;
      } else {
        const errMsg = res.message || "上传失败";
        throw new ERROR(errMsg);
      }
    });
  }
};
