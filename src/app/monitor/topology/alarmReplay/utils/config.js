export const getDefaultConfig = () => {
  return {
    canvasX: 0,
    canvasY: 0,
    zoom: 1,
    backgroundSet: {
      usePureColor: false,
      color: "#eee",
      bgImg: "",
      floatImg: { img: "" },
      bgStyle: "",
    },
    labelColor: "#000000",
    lineTextColor: "#000000",
    eagleEye: true,
    name: "",
    nodeStyle: "normal" || "card",
    alarmLevel: 0,
  };
};
