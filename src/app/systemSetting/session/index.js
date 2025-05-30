import sessionService from "@/api/systemSetting/session/sessionService";
import moment from 'moment';
import { mapGetters } from 'vuex'

import { getArray } from "@/utils/index";

export default {
  name: 'session',
  data() {
    return {
      multipleSelection: [],
      config: {
        selectMode: "multi",
        selectable: (row) => {
          return this.$store.getters.userInfo.id !== row.id;
        },
        columns: [{ name: "sessionId", label: "会话ID", width: 300 },
        { name: "name", label: "账户", width: 200 },
        { name: "ip", label: "登录IP", width: 200 },
        { name: "loginTime", label: "登录时间", type: Date, width: 200 },
        {
          name: "loginDuration",
          label: "登录时长",
          type: "template",
          search: true,
          sortMethod: (a, b, type) => {
            // 升序
            if (type == 'asc') {
              return b.loginDurationTime - a.loginDurationTime;
            } else {
              return a.loginDurationTime - b.loginDurationTime;
            }
          },
          width: 200,
        }],
        operation: {
          // actions: [{
          //   name: "session-sum",
          //   label: "会话统计",
          //   icon: "&#xe60e;",
          //   act: this.sessionSum,
          // }],
          // width: 100
        },
        sort: { column: 'loginTime', order: 'desc' },
      },
      page: [],
      pageCopy: [],
      search: {
        mode: "keywords",
        keywords: "",
        filters: [],
        columns: []
      },
      pageSizes: [15, 30, 50, 100],
      sort: {},
      nowTime: '',
      temp: "",
      login: [],
      isUpdate: false,

    }
  },
  computed: {
    ...mapGetters([
      'userInfo'
    ]),
    // 判断是否是系统管理员
    ifAdministrator() {
      const roles = getArray(this.userInfo?.roles);
      return roles.includes("administrator");
    },
  },
  created() {
    if (this.config.columns != null && this.config.columns.length > 0) {
      for (let column of this.config.columns) {
        if (column.search === false || column.search === "false") {
        } else {
          this.search.columns.push({ value: column.name, label: column.label });
        }
      }
    }
    this.init()
  },
  mounted() {
    clearInterval(myTimeDisplay);//销毁之前定时器
    var myTimeDisplay = setInterval(() => {
      this.addLogin(); //每秒更新一次时间
    }, 1000);
    //通过$once 这个事件侦听器在定义完定时器之后的位置来清除定时器
    this.$once('hook:beforeDestory', () => {
      clearInterval(myTimeDisplay)
    })
  },
  methods: {
    init() {
      this.getData()

      // ####### HITE-MAIN-TABLE ##########
      if (this.config.pageNum == null) {
        this.config.pageNum = 1;
      }
      if (this.config.pageSize == null) {
        this.config.pageSize = this.pageSizes[0];
      }
      this.sort = this.config.sort;
      this.loadPage();
      // ####### HITE-MAIN-TABLE ##########
    },
    addLogin() {
      for (let v of this.page) {
        const { durationCN, durationTime } = this.loginDuration(v.loginTime);
        v.loginDuration = durationCN;
        v.loginDurationTime = durationTime;
      }
    },
    loadPageConfig() {
      this.page = []
      this.page = this.pageCopy.slice()
      //判断
      if (this.search.mode == "keywords") {
        for (let o of this.pageCopy) {
          //模糊查询
          if (o.name.indexOf(this.search.keywords) == -1
            && o.loginDuration.indexOf(this.search.keywords) == -1
            && o.sessionId.indexOf(this.search.keywords) == -1
            && moment(o.loginTime).format("YYYY-MM-DD HH:mm:ss").indexOf(this.search.keywords) == -1
            && o.ip.indexOf(this.search.keywords) == -1) {
            this.page.splice(this.page.findIndex(v => v.sessionId === o.sessionId), 1)
          }
        }
        //高级查询
      } else if (this.search.mode == "advanced") {
        for (let o of this.search.filters) {
          let temp = this.advancedSearch(o)
          //temp传来的是不符合条件的sessionId，直接删掉
          this.page = this.page.filter(
            (item) => !temp.some((e) => e === item.sessionId)
          )
          if (this.page.length < 1)
            break
        }
      } else {
        this.$message.error("即非模糊查询也非高级查询");
      }

      // 根据筛选结果手动分页
      const { pageNum, pageSize} = this.config;
      const startIndex = (pageNum - 1) * pageSize;
      const endIndex = pageNum * pageSize;
      const totalResult = this.page;
      const slicedList = totalResult.slice(startIndex, endIndex);
      this.page = slicedList

      this.config.total = totalResult.length;
    },
    //高级搜索只保留四种情况
    advancedSearch(arr) {
      console.log("params:",arr);
      console.log("this.page:",this.page);
      let res = []
      if (arr.column == '' || (arr.params == '' && arr.comparison.toUpperCase() != "IS_N" && arr.comparison.toUpperCase() != "IS_NN"))
        return []
      if (arr.comparison.toUpperCase() == "EQ") {
        for (let o of this.page) {
          if (arr.column === 'loginTime') {
            //不等于的存进去
            if (moment(o[arr.column]).format("YYYY-MM-DD HH:mm:ss") != arr.params)
              res.push(o.sessionId)
          } if (arr.column === 'loginDuration') {
            let loginDurationTime = o['loginDurationTime'];
            let duration = +arr.params * 3600000
            //不等于的存进去
            if (loginDurationTime != duration)
              res.push(o.sessionId)
          }else {
            //不等于的存进去
            if (o[arr.column] != arr.params )
              res.push(o.sessionId)
          }
        }
      }
      else if (arr.comparison.toUpperCase() == "NE") {
        for (let o of this.page) {
          if (arr.column === 'loginTime') {
            if (moment(o[arr.column]).format("YYYY-MM-DD HH:mm:ss") == arr.params)
              res.push(o.sessionId)
          } if (arr.column === 'loginDuration') {
            let loginDurationTime = o['loginDurationTime'];
            let duration = +arr.params * 3600000
            //不等于的存进去
            if (loginDurationTime == duration)
              res.push(o.sessionId)
          } else {
            if (o[arr.column] == arr.params)
              res.push(o.sessionId)

          }
        }
      }
      else if (arr.comparison.toUpperCase() == "LIKE") {
        for (let o of this.page) {
          if(arr.column === 'loginDuration'){
            let loginDurationTime = o['loginDurationTime'];
            let duration = +arr.params * 3600000
            console.log("loginDurationTime:",loginDurationTime);
            console.log("duration:",duration);
            //不等于的存进去
            if (loginDurationTime < duration)
              res.push(o.sessionId)
            console.log("res:",res);
          } else if (o[arr.column].indexOf(arr.params) == -1)
            res.push(o.sessionId)
        }
      }
      else if (arr.comparison.toUpperCase() == "NOT_LIKE") {
        for (let o of this.page) {
          //包含的存进去
          if(arr.column === 'loginDuration'){
            let loginDurationTime = o['loginDurationTime'];
            let duration = +arr.params * 3600000
            //不等于的存进去
            if (loginDurationTime >= duration)
              res.push(o.sessionId)
          } else if (o[arr.column].indexOf(arr.params) != -1)
            res.push(o.sessionId)
        }
      }
      return res
    },
    getData() {
      sessionService.querySession().then(res => {
        if (res.status == 200) {
          res.data = res.data.filter((item) => {
            return item.type !== "app";
          });
          this.page = res.data
          for (let i = 0; i < this.page.length; i++) {
            const { durationCN, durationTime } = this.loginDuration(this.page[i].loginTime);
            this.$set(this.page, i, { ...this.page[i], loginDuration: durationCN, loginDurationTime: durationTime })
          }
          this.pageCopy = this.page.slice();
          this.config.total = this.page.length;
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    //参数是登录时间，返回的是登录时长
    loginDuration(temp) {
      return this.__formatDurationTime(temp);
    },

    sessionExit(row) {
      this.$hiteConfirm('确认退出吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        sessionService.deleteSession([row.id]).then(res => {
          if (res.status === 200) {
            this.$message({
              message: '退出成功',
              type: 'success'
            });
          } else {
            // this.$message({
            //   message: '退出失败:' + res.message,
            //   type: 'error'
            // });
            this.$errorTip('退出失败:' + res.message);
          }
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消操作'
        })
      })
    },
    sessionExitAll() {
      let selection = this.$refs.table.getSelection();
      if (selection.length == 0) {
        this.$message({
          message: '请至少选择一条记录，再批量退出',
          type: 'warning'
        });
        return
      }
      this.$hiteConfirm('确认退出吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.multipleSelection = selection.map(item => item.id);
        sessionService.deleteSession(this.multipleSelection).then(res => {
          if (res.status === 200) {
            this.$batchInfo({ data: res.data, type: "退出" });
            this.reloadData();
          } else {
            this.$errorTip("退出失败:" + res.message);
          }
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消操作'
        })
      })

    },




    // ####### HITE-MAIN-TABLE ##########
    reloadData() {
      this.loadPage();
    },
    onKeywordSearch() {
      this.config.pageNum = 1;
      this.loadPage();
    },
    onFilterSearch() {
      this.config.pageNum = 1;
      this.loadPage();
    },
    addFilter() {
      this.search.filters.push({ column: "", comparison: "EQ", params: "", condition: "AND" });
    },
    delFilter(index) {
      this.search.filters.splice(index, 1);
    },
    onSortChange(sort) {
      this.config.pageNum = 1;
      this.sort = sort;
      this.loadPage();
    },
    onCurrent(val) {
      this.$emit('current', val);
    },
    onRowClick(val) {
      this.$emit('rowClick', val);
    },
    onRowDBClick(val) {
      this.$emit('rowDBClick', val);
    },
    onPageNumChange(pageNum) {
      this.config.pageNum = pageNum;
      this.loadPage();
    },
    onSizeChange(pageSize) {
      this.config.pageSize = pageSize;
      this.loadPage();
    },
    getSelection() {
      return this.$refs.table.getSelection();
    },
    onSelectionChange(selection) {
      this.$emit("selectionChange", selection);
    },
    loadPage() {
      this.loadPageConfig()
    },
    changeHandle(index, val, filter) {
      //介于和在列表中的paramsFR等暂时不清空
      this.search.filters[index].params = ""
      // this.search.filters[index].comparison = ""
      if (this.search.columns && this.search.columns.length > 0) {
        for (let col of this.search.columns) {
          if (col.value == val) {
            this.search.filters[index].isBoolean = false
            this.search.filters[index].meta = false
            if (col.isBoolean) {
              this.search.filters[index].isBoolean = true
            } else if (col.meta) {
              this.search.filters[index].meta = true
            }
            filter.type = col.type;
            filter.comparison = 'EQ'
            break
          }
        }
      }

    },

    changeCom(index) {
      this.search.filters[index].params = ""
    },


  },
  watch: {
    "search.mode": {
      handler(val) {
        if (val == "keywords") {
          this.search.filters.splice(0, this.search.filters.length);
          this.onKeywordSearch();
        } else {
          this.search.filters.push({ column: "", comparison: "EQ", params: "", condition: "AND" });
          this.search.keywords = "";
        }
      }
    },
    ifAdministrator: {
      handler(val) {
        const actions = getArray(this.config.operation.actions);
        const findDeleteIndex = actions.findIndex(
          (item) => item.name === "delete"
        );
        const hasDeleteBtn = findDeleteIndex > -1;

        // 如果是系统管理员
        if (val) {
          // 如果没有强退按钮，那么添加强退按钮
          if (!hasDeleteBtn) {
            actions.push({
              name: "delete",
              label: "强制退出",
              icon: "session-exit",
              act: this.sessionExit,
              validate: (row) => {
                const ifSelf = row.id === this.$store.getters.userInfo.id;
                return !ifSelf;
              },
            });
          }
        } else {
          // 如果不是系统管理员，且存在强退按钮，那么删除强退按钮
          if (hasDeleteBtn) {
            actions.splice(findDeleteIndex, 1);
          }
        }

        this.config.operation.actions = actions;
      },
      immediate: true
    }
  },
  // ####### HITE-MAIN-TABLE ##########
};
