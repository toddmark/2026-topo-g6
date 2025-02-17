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
  },
  data() {
    return {};
  },
  methods: {
    listCellClick({ event, cell, index }) {
      const { scope, column } = this;
      const { clickable, onlyChildClickable = false } = column;
      if (!clickable) return;

      const isOnlyChild = this.list.length === 1;
      if (isOnlyChild && !onlyChildClickable) return;

      this.$emit("list-cell-click", {
        event,
        cell,
        scope,
        column,
        cellIndex: index,
      });
    },
    getListCellVal({ cell }) {
      if (isObject(cell)) {
        const { column } = this;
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
