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
      { name: "manufacturer", label: "厂商", type: "meta", width: 160 },
      { name: "model", label: "型号", width: 160 },
    ],
    sort: { column: "id", order: "desc" },
  },
  toBeSelectedPage: [],
  selectionOfToBeSelected: [],
  selectedTableConfig: {
    selectMode: "multi",
    columns: [
      { name: "ip", label: "管理IP", width: 160, sortable: "auto" },
      {
        name: "manufacturer",
        label: "厂商",
        type: "meta",
        width: 160,
        sortable: "auto",
      },
      {
        name: "model",
        label: "型号",
        type: "ip",
        width: 160,
        sortable: "auto",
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
