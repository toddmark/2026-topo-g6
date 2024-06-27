import Vue from "vue";
import utils from "@/utils/utils";
import iconService from "@/api/icon/iconService.js";
import { ERROR } from "dropzone";
const defaultAccept = [".svg", ".png", ".jpg", ".jpeg"];
const PER_MB_BYTES = 1048576; // 1024 * 1024
const TEN_MB_BYTES = 10485760;
export const UPLOAD_SUCCESS_CODE = "1";
export const UPLOAD_FAIL_CODE = "2";
export const FILE_TYPE_CODE = "3";
export const FILE_SIZE_CODE = "4";
export const FILE_EMPTY_CODE = "5";

export const upload = (params = {}) => {
  const {
    file,
    category,
    acceptList = [...defaultAccept],
    limitBytes = TEN_MB_BYTES,
    autoCommit = true,
  } = params;

  return new Promise((resolve) => {
    if (file) {
      const ifAcceptFileType = acceptList.some((suffix) =>
        utils.endsWith(file.name, suffix)
      );

      if (!ifAcceptFileType) {
        return resolve({
          status: "rejected",
          code: FILE_TYPE_CODE,
          message: "文件格式不正确，请重新上传！",
        });
      }

      const mb = file.size / PER_MB_BYTES;
      const limitMb = limitBytes / PER_MB_BYTES;

      if (mb > limitMb) {
        return resolve({
          status: "rejected",
          code: FILE_SIZE_CODE,
          message: `文件不能超过${limitMb}M，请重新上传！`,
        });
      }

      const formData = new FormData();

      formData.append("file", file);

      iconService.upload(formData, category, autoCommit).then((res) => {
        if (res.status == 200) {
          resolve({
            status: "fulfilled",
            code: UPLOAD_SUCCESS_CODE,
            data: res.data,
          });
        } else {
          resolve({
            status: "rejected",
            code: UPLOAD_FAIL_CODE,
            message: "上传失败",
          });
        }
      });
    } else {
      resolve({
        status: "rejected",
        code: FILE_EMPTY_CODE,
        message: "文件为空",
      });
    }
  });
};
