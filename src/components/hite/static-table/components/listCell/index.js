import { isObject } from "@/utils/index";

export default {
  name: "ListCell",
  props: {
    // 列信息
    column: {
      type: Object,
      default: () => ({}),
    },
    scope: {
      type: Object,
      default: () => ({}),
    },
    crtListCell: {
      type: Object,
      default: () => ({}),
    },
    list: {
      type: Array,
      default: () => [],
    },
    // 当前选中Listcell
    selected: {
      type: Boolean,
      default: false,
    },
    value: {},
  },
  data() {
    return {};
  },
  methods: {
    listCellClick({ event, cell, index }) {
      const { scope, column } = this;
      const { clickable } = column;
      if (!clickable) return;

      this.$emit("listCellClick", {
        event,
        cell,
        scope,
        column,
        cellIndex: index,
      });
    },
    getListCellVal({ cell, column }) {
      if (isObject(cell)) {
        const { path } = column;

        if (typeof path === "string" && path.length > 0) {
          return this.path2Value({ obj: cell, path });
        } else {
          return null;
        }
      } else {
        return cell;
      }
    },
  },
};
