import {
  getToolbox,
  getSeries,
  getLegend,
  getTooltip,
  getGraphic,
} from "./util.js";

export const getOptions = (args = {}) => {
  return {
    toolbox: getToolbox(args),
    legend: getLegend(args),
    tooltip: getTooltip(args),
    graphic: getGraphic(args),
    series: getSeries(args),
  };
};
