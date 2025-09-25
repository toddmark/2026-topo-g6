import meta from "@/utils/meta.js";

export const BASIC_NAME = "1";
export const DISCOVER_NAME = "2";

export const getDefaultNames = () => {
  return [BASIC_NAME, DISCOVER_NAME];
};

const defaultColumns = [
  { name: "metaClass", label: "资源类型", width: 150, type:"meta"},
  { name: "label", label: "名称", width: 150, type: "template" },
  {
    name: "ip",
    label: "IP地址",
    width: 150,
    type: "list",
    listKey: "data.ips",
    path: "ip",
    dataType: "IP",
    widthFixed: true,
  },
  { name: "data.mac", label: "MAC地址", width: 150, widthFixed: true, sortable: false, search: false },
  { name: "type", label: "状态", type: "enum", enum:"discovery_result_type", width: 80, search: false }
]
const linkColumns = [
  { name: "metaClass", label: "资源类型", width: 150, type:"meta", widthFixed: true},
  { name: "label", label: "名称", type: "template" },
  { name: "data.fromClassName", label: "起点资源", width: 100, sortable: false, search: false},
  { name: "data.fromIp", label: "起点IP", width: 150, type:"ip", widthFixed: true, sortable: false, search: true},
  { name: "data.toClassName", label: "终点资源", width: 100, sortable: false, search: false},
  { name: "data.toIp", label: "终点IP", width: 150, type:"ip", widthFixed: true, sortable: false, search: true},
  // { name: "cableType", label: "线缆类别", type: "enum", enum:"cable_type", width: 85, sortable: false, search: false, widthFixed: true },
  { name: "type", label: "状态", type: "enum", enum:"discovery_result_type", width: 80, widthFixed: true, search: false }
]

export const getMonacoEditorConfig = () => {
  return {
    visible: false,
    title: "",
    text: "",
  };
};

export const getTableColumns = (metaClass) => {
  if(!metaClass || (!meta.is(metaClass, "Link") && !meta.is(metaClass, "PhysicalLink"))) {
    return defaultColumns
  }
  return linkColumns
}
