import { cloneDeep } from "lodash";

const defaultScanParametersDialog = {
  visible: false,
  loading: false,
  cfmBtnLoading: false,
  form: {
    ipAccess: false,
    macBinding: false,
    portBinding: false,
    alertLevel: 3,
    noticeMethodId: null,
  },
  rules: {},
  alertTypeOptions: [
    {
      label: "未授权IP",
      displayLabel: "未授权IP",
      formKey: "ipAccess",
    },
    {
      label: "IP-MAC变更",
      displayLabel: "IP-MAC变更",
      formKey: "macBinding",
    },
    {
      label: "接入端口变更",
      displayLabel: "接入端口变更",
      formKey: "portBinding",
    },
  ],
  commonRadioOptions: [
    {
      label: "紧急",
      value: 5,
      class: "urgency",
    },
    {
      label: "高级",
      value: 4,
      class: "senior",
    },
    {
      label: "普通",
      value: 3,
      class: "lurgency",
    },
    {
      label: "警告",
      value: 2,
      class: "general",
    },
    {
      label: "提示",
      value: 1,
      class: "hint",
    },
  ],
  noticeMethodOptions: [],
};

export const getDefaultScanParametersDialog = () => {
  return cloneDeep(defaultScanParametersDialog);
};
