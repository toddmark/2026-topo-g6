export const BASIC_NAME = "1";
export const DISCOVER_NAME = "2";

export const getDefaultNames = () => {
  return [BASIC_NAME, DISCOVER_NAME];
};

export const getMonacoEditorConfig = () => {
  return {
    visible: false,
    title: "",
    text: "",
  };
};
