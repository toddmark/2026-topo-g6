const defaultPageNum = 1;
const defaultPageSize = 15;

export default class Pagination {
  constructor({
    list = [],
    pageNum = defaultPageNum,
    pageSize = defaultPageSize,
  } = {}) {
    this.list = list;
    this.pageNum = pageNum;
    this.pageSize = pageSize;
  }

  setList({ list }) {
    this.list = list;
  }

  getList() {
    return this.list;
  }

  pushAfterList({ list }) {
    this.list = [...this.list, ...list];
  }

  deleteFromList({ list, condition }) {
    this.list = this.list.filter((item) => {
      if (typeof condition === "function") {
        return !condition(item);
      } else {
        return !list.includes(item);
      }
    });
  }

  setPageNum({ pageNum }) {
    this.pageNum = pageNum;
  }

  setPageSize({ pageSize }) {
    this.pageSize = pageSize;
  }

  getPageList(config = {}) {
    const { pageNum = this.pageNum, pageSize = this.pageSize } = config;
    const { list } = this;
    const total = list.length;
    const totalPage = Math.ceil(total / pageSize);
    const currentPage = Math.min(pageNum, totalPage);
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = currentPage * pageSize;
    const slicedList = list.slice(startIndex, endIndex);

    this.pageNum = currentPage;
    this.pageSize = pageSize;

    return {
      total,
      pageNum: this.pageNum,
      pageSize: this.pageSize,
      total,
      totalPage,
      list: slicedList,
    };
  }
}
