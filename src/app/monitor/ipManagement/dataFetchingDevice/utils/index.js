import { cloneDeep } from "lodash";
import Pagination from "@/utils/pagination";

const defaultConfigDialog = {
  visible: false,
  loading: false,
  confirmBtnLoading: false,
  toBeSelectedTableConfig: {
    selectMode: "multi",
    columns: [
      { name: "ip", label: "管理IP", width: 160 },
      {
        name: "metaClass",
        label: "厂商",
        type: "enum",
        enum: "network_manufacturer",
        width: 160,
      },
      { name: "model", label: "型号", width: 160 },
    ],
    sort: { column: "id", order: "desc" },
  },
  toBeSelectedPage: [],
  selectionOfToBeSelected: [],
  selectedTableConfig: {
    selectMode: "multi",
    columns: [
      { name: "ip", label: "管理IP", width: 160 },
      {
        name: "metaClass",
        label: "厂商",
        type: "enum",
        enum: "network_manufacturer",
        width: 160,
      },
      {
        name: "model",
        label: "型号",
        type: "ip",
        width: 160,
      },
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
