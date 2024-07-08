export default class ExpandRows {
  expandedRowsMap = new Map();
  rowsKey = "id";
  constructor(params = {}) {
    const { rowsKey = "id" } = params;
    this.rowsKey = rowsKey;
  }

  getKey = (row) => {
    return row[this.rowsKey];
  };

  init = async (params = {}) => {
    const { rows, expandable = true } = params;

    const totalRowsMap = rows.reduce((map, row) => {
      const key = this.getKey(row);
      map.set(key, true);

      if (!this.expandedRowsMap.has(key)) {
        this.expandedRowsMap.set(key, expandable);
      }

      return map;
    }, new Map());

    [...this.expandedRowsMap].filter(([key]) => {
      if (!totalRowsMap.has(key)) {
        this.expandedRowsMap.delete(key);
      }
    });

    [...this.expandedRowsMap].forEach(([key, value]) => {
      const row = rows.find((row) => row[this.getKey(row)] === value);
      if (row) {
        this.$refs.table.toggleRowExpansion(row, true);
      }
    });
  };

  set = ({ row, expandable }) => {
    const key = this.getKey(row);
    if (expandable != null) {
      this.expandedRowsMap.set(key, expandable);
    } else {
      const currentExpandable = this.expandedRowsMap.get(key);
      this.expandedRowsMap.set(key, !currentExpandable);
    }
  };

  get = (row) => {
    const key = this.getKey(row);
    return this.expandedRowsMap.get(key);
  };

  has = (row) => {
    const key = this.getKey(row);
    return this.expandedRowsMap.has(key);
  };

  clear = () => {
    this.expandedRowsMap.clear();
  };
}
