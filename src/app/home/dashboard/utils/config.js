import { ADD, EDIT, COPY } from "./constant";

export const getNameKeyDialogCfg = () => {
  return {
    visible: false,
    id: null,
  };
};

export const getMode2Label = () => {
  return { [ADD]: "新增", [EDIT]: "设置", [COPY]: "复制" };
};
