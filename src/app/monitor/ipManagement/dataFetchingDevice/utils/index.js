import { cloneDeep } from "lodash";
import Pagination from "@/utils/pagination";

const defaultConfigDialog = {
  visible: false,
  loading: false,
  confirmBtnLoading: false,
  toBeSelectedTableConfig: {
    selectMode: "multi",
    columns: [
      { name: "label", label: "管理IP", width: 120 },
      { name: "metaClass", label: "厂商", type: "meta", width: 80 },
      { name: "ip", label: "IP地址", type: "型号", width: 100 },
    ],
    sort: { column: "id", order: "desc" },
  },
  toBeSelectedPage: [],
  selectionOfToBeSelected: [],
  selectedTableConfig: {
    selectMode: "multi",
    columns: [
      { name: "label", label: "资源名称", width: 120, sortable: "auto" },
      {
        name: "metaClass",
        label: "资源类型",
        type: "meta",
        width: 80,
        sortable: "auto",
      },
      { name: "ip", label: "IP地址", type: "ip", width: 100, sortable: "auto" },
    ],
    total: 0,
  },
  selectedPage: [],
  selectionOfSelected: [],
  pager: new Pagination(),
};

export const getDefaultConfigDialog = () => {
  return cloneDeep(defaultConfigDialog);
};
