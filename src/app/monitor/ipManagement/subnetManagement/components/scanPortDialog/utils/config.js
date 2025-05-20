import { getArray, getObject, getEnum } from "@/utils/index";

export const IP_SCAN_PORT = "ip_scan_port";
export const getPortOptions = () => {
  const { options } = getObject(getEnum(IP_SCAN_PORT));
  return getArray(options).map((opt) => {
    opt.value = Number(opt.value);
    return opt;
  });
};

export const getRules = () => {
  return {
    ports: [
      {
        type: "array",
        validator(rule, ports, callback) {
          const ifSomeoneNull = ports.some((item) => !item.value);

          if (ifSomeoneNull) {
            return callback("请输入端口");
          }

          callback();
        },
      },
    ],
  };
};

export const SCANNING = "scanning";
export const SUCCEED = "succeed";
export const FAILED = "failed";
