import { cloneDeep } from "lodash";

const defaultScanParametersDialog = {
  visible: false,
  loading: false,
  cfmBtnLoading: false,
  form: {
    scanStatus: "0",
    scanInterval: 60,
    alertStatus: "0",
    importAlertLevel: "3",
    macBindingAlertLevel: "3",
    portBindingAlertLevel: "3",
    switchIdList: [],
  },
  rules: {
    scanInterval: [{ required: true, message: "不能为空", trigger: "change" }],
    switchIdList: [{ type: "array", required: true, message: "不能为空", trigger: "change" }],
  },
  commonRadioOptions: [
    {
      label: "紧急",
      value: "5",
      class: "urgency",
    },
    {
      label: "高级",
      value: "4",
      class: "senior",
    },
    {
      label: "普通",
      value: "3",
      class: "lurgency",
    },
    {
      label: "警告",
      value: "2",
      class: "general",
    },
    {
      label: "提示",
      value: "1",
      class: "hint",
    },
  ],
};

export const getDefaultScanParametersDialog = () => {
  return cloneDeep(defaultScanParametersDialog);
};

export const MINUTES_IN_SINGLE_DAY = 24 * 60;
