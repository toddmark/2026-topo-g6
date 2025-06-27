export default {
  name: "HiteHorizontalTable",
  props: {
    rows: {
      type: Array,
      required: true,
    },
    list: {
      type: Array,
      required: true,
    },
    columnKey: {
      type: String,
      default: "id",
    },
    thStyle: {
      type: Object,
      default: () => ({}),
    },
  },
  methods: {
    showDate(v) {
      return this.__formatTime(v, "YYYY-MM-DD HH:mm:ss");
    },
    getCellValue(column, row) {
      try {
        let name = row.name;

        if (row.type === "list") {
          if (row.listKey) {
            name = row.listKey;
          }
        }

        // 如果name的组成形式是 A.B，则先要判断column.A是否为null，否则直接获取，容易报错Cannot read properties of null
        const ns = name.split(".");

        let result = null;
        if (ns.length > 1) {
          let nsJoint = ns[0];
          result = column[nsJoint];
          if (result == null) {
            return;
          }
          for (let i = 1; i < ns.length - 1; i++) {
            result = result[ns[i]];
            if (result == null) {
              return;
            }
          }
          result = result[ns[ns.length - 1]];
        } else {
          result = column[name];
        }
        if (result != null) {
          if (row.unit != null && row.unit != "") {
            return this.__tFormatUnit({
              value: result,
              unit: row.unit,
              divisor: row.divisor,
            });
          } else {
            return result;
          }
        }
      } catch (ex) {
        console.log(ex);
      }
      return "";
    },
    getThStyle({ row }) {
      return {
        ...this.thStyle,
      };
    },
  },
};
