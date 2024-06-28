import iconService from "@/api/icon/iconService.js";
const defaultAccept = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const PER_MB_BYTES = 1048576; // 1024 * 1024
export const TEN_MB_BYTES = 10485760;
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
      const ifAcceptFileType = acceptList.includes(file.type);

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
const base64ImgRegex =
  /<img[^>]+src="data:image\/([^;]+);base64,([^"]+)"[^>]*(\/>|>)/g;
// 将base64转换为文件
export const base64Str2File = ({ base64Str, mimeType, filename }) => {
  const bstr = atob(base64Str); // 使用atob()对base64数据进行解码  结果是一个文件数据流 以字符串的格式输出
  let n = bstr.length; // 获取解码结果字符串的长度
  // 根据解码结果字符串的长度创建一个等长的整形数字数组
  // 但在创建时 所有元素初始值都为 0
  const u8arr = new Uint8Array(n);

  while (n--) {
    u8arr[n] = bstr.charCodeAt(n);
  }

  return new File([u8arr], filename, { type: `image/${mimeType}` });
};

export const getBase64Matches = (params = {}) => {
  const { content } = params;
  let matches = [];

  if (content) {
    matches = [...content.matchAll(base64ImgRegex)];
  }

  return matches;
};

export const addStyleToImgString = (imgString, styles) => {
  // 创建一个新的临时元素，用来存放img的HTML
  var tempDiv = document.createElement("div");
  tempDiv.innerHTML = imgString.trim(); // 确保字符串首尾没有空白字符

  // 获取第一个（或仅有的）img元素
  var imgElement = tempDiv.querySelector("img");
  if (imgElement) {
    // 应用样式对象到img元素
    Object.keys(styles).forEach(function (key) {
      imgElement.style[key] = styles[key];
    });

    // 将修改后的DOM元素转换回HTML字符串（但这里我们只关心img标签）
    var newImgString = imgElement.outerHTML;

    return newImgString;
  } else {
    // 如果没有找到img元素，返回原始字符串
    return imgString;
  }
};

export const uploadBase64Img = async (params = {}) => {
  let ifHasFail = false;
  let { content, limitBytes = TEN_MB_BYTES } = params;
  const matches = getBase64Matches(params);

  if (matches.length === 0) {
    return { content, ifHasFail };
  }

  const ts = Date.now();
  const uploadPromises = matches.map(
    ([fullMatch, mimeType, base64Str], index) => {
      const file = base64Str2File({
        base64Str,
        mimeType,
        filename: `${ts}-${index}`,
      });

      return new Promise(async (resolve) => {
        const { code, data, status } = await upload({
          ...params,
          file,
          limitBytes,
        });
        resolve({ fullMatch, code, data, status });
      });
    }
  );
  const results = await Promise.all(uploadPromises);

  results.forEach(({ fullMatch, code, data, status }) => {
    if (status === "fulfilled") {
      const url = `ops/api/v1/icon/download/${data}`;
      content = content.replace(fullMatch, `<img src="${url}" />`);
    } else {
      const fullMatchWithFailClass = addStyleToImgString(fullMatch, {
        border: "5px solid red",
      });
      content = content.replace(fullMatch, fullMatchWithFailClass);

      ifHasFail = true;
    }
  });

  return { content, ifHasFail };
};
