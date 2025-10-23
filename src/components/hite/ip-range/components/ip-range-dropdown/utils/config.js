export const SINGLE = "single";
export const BATCH = "batch";

export const getIpOptions = () => {
  return [
    { value: SINGLE, label: "单个" },
    { value: BATCH, label: "批量" },
  ];
};
