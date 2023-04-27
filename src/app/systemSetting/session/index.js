import sessionService from "@/api/systemSetting/session/sessionService";
import moment from 'moment';
export default {
  name: 'session',
  data() {
    return {
      multipleSelection: [],
      config: {
        selectMode: "multi",
        columns: [{ name: "sessionId", label: "会话ID", sortable: false, search: false },
        { name: "name", label: "账户" },
        { name: "loginTime", label: "登录时间", type: Date, search: false },
        { name: "ip", label: "登录IP" },
        { name: "loginDuration", label: "登录时长", type: "template", search: false }],
        operation: {
          actions: [{ name: "delete", label: "退出", permission: "sso:session:del", icon: "session-exit", act: this.sessionExit }],
          width: 100
        },
        sort: { column: 'loginTime', order: 'desc' },
        stripe: false
      },
      page: [],
      pageCopy: [],
      search: {
        mode: "keywords",
        keywords: "",
        filters: [],
        columns: []
      },
      sort: {},
      nowTime: '',
      temp: "",
      login: [],
      isUpdate: false,

    }
  },
  created() {
    this.getData()

    // ####### HITE-MAIN-TABLE ##########
    if (this.config.columns != null && this.config.columns.length > 0) {
      for (let column of this.config.columns) {
        if (column.search === false || column.search === "false") {
        } else {
          this.search.columns.push({ value: column.name, label: column.label });
        }
      }
    }
    if (this.config.pageNum == null) {
      this.config.pageNum = 1;
    }
    if (this.config.pageSize == null) {
      this.config.pageSize = 10;
    }
    this.sort = this.config.sort;
    this.loadPage();
    // ####### HITE-MAIN-TABLE ##########
  },
  mounted() {
    //this.addLogin();//进入页面调用该方法获取当前时间
    clearInterval(myTimeDisplay);//销毁之前定时器
    var myTimeDisplay = setInterval(() => {
      this.addLogin(); //每秒更新一次时间
    }, 1000);
    //通过$once 这个事件侦听器在定义完定时器之后的位置来清除定时器
    this.$once('hook:beforeDestory', () => {
      clearInterval(myTimeDisplay)
    })
  },
  computed: {
  },

  methods: {
    addLogin() {
      for (let v of this.page)
        v.loginDuration = this.loginDuration(v.loginTime, v.name)
    },

    loadPageConfig() {
      this.page = []
      this.page = this.pageCopy.slice()
      //做判断
      if (this.search.mode == "keywords") {
        for (let o of this.pageCopy) {
          //模糊查询
          if (o.name.indexOf(this.search.keywords) == -1
            && o.loginDuration.indexOf(this.search.keywords) == -1
            && o.sessionId.indexOf(this.search.keywords) == -1
            && moment(o.loginTime).format("YYYY-MM-DD HH:mm:ss").indexOf(this.search.keywords) == -1
            && o.ip.indexOf(this.search.keywords) == -1) {
            this.page.splice(this.page.findIndex(v => v.id === o.id), 1)
            //debugger
          }
        }
        //高级查询
      } else if (this.search.mode == "advanced") {
        for (let o of this.search.filters) {
          //debugger
          let temp = this.advancedSearch(o)
          //debugger
          //temp传来的是不符合条件的id，直接删掉
          this.page = this.page.filter(
            (item) => !temp.some((e) => e === item.id)
          )
          if (this.page.length < 1)
            break
          //debugger
        }
        //debugger
      } else {
        this.$message.error("即非模糊查询也非高级查询");
      }
    },
    advancedSearch(arr) {
      let res = []
      if (arr.column == '' || (arr.params == '' && arr.comparison.toUpperCase() != "IS_N" && arr.comparison.toUpperCase() != "IS_NN"))
        return []
      if (arr.comparison.toUpperCase() == "EQ") {
        //等于!!this.page可能有问题？
        for (let o of this.page) {
          //debugger
          //不等于的存进去
          if (o[arr.column] != arr.params)
            res.push(o.id)
        }
      }
      else if (arr.comparison.toUpperCase() == "NE") {
        //不等于
        for (let o of this.page) {
          //debugger
          //等于的存进去
          if (o[arr.column] == arr.params)
            res.push(o.id)
        }
      }
      // else if (arr.comparison.toUpperCase() == "GT") {
      //   //大于
      //   for (let o of this.page) {
      //     //debugger
      //     //小于等于的存进去
      //     if (o[arr.column] <= arr.params)
      //       res.push(o.id)
      //   }
      // }
      // else if (arr.comparison.toUpperCase() == "LT") {
      //   //小于
      //   for (let o of this.page) {
      //     //debugger
      //     //大于等于的存进去
      //     if (o[arr.column] >= arr.params)
      //       res.push(o.id)
      //   }
      // }

      // else if (arr.comparison.toUpperCase() == "GE") {
      //   //大于等于
      //   for (let o of this.page) {
      //     //debugger
      //     //小于的存进去
      //     if (o[arr.column] < arr.params)
      //       res.push(o.id)
      //   }
      // }

      // else if (arr.comparison.toUpperCase() == "LE") {
      //   //小于等于
      //   for (let o of this.page) {
      //     //debugger
      //     //大于的存进去
      //     if (o[arr.column] > arr.params)
      //       res.push(o.id)
      //   }
      // }
      else if (arr.comparison.toUpperCase() == "LIKE") {
        //包含
        for (let o of this.page) {
          //debugger
          //不包含的存进去
          if (o[arr.column].indexOf(arr.params) == -1)
            res.push(o.id)
        }
      }
      else if (arr.comparison.toUpperCase() == "NOT_LIKE") {
        //不包含
        for (let o of this.page) {
          //debugger
          //包含的存进去
          if (o[arr.column].indexOf(arr.params) != -1)
            res.push(o.id)
        }
      }
      // else if (arr.comparison.toUpperCase() == "IN") {
      //   //在列表中
      //   for (let o of this.page) {
      //     //不在列表中的存进去
      //     if (JSON.parse(arr.params).indexOf(o[arr.column]) == -1)
      //       res.push(o.id)
      //   }
      // }
      // else if (arr.comparison.toUpperCase() == "N_I") {
      //   //不在列表中
      //   for (let o of this.page) {
      //     //在列表中的存进去
      //     if (JSON.parse(arr.params).indexOf(o[arr.column]) != -1)
      //       res.push(o.id)
      //   }
      // }
      // else if (arr.comparison.toUpperCase() == "BT") {
      //   //介于
      //   for (let o of this.page) {
      //     //不介于的存进去
      //     let temp = arr.params.split(',')
      //     if (o[arr.column] < temp[0] || o[arr.column] > temp[1])
      //       res.push(o.id)
      //   }
      // }
      // else if (arr.comparison.toUpperCase() == "IS_N") {
      //   //为空
      //   for (let o of this.page) {
      //     //不为空的存进去
      //     if (o[arr.column] != "" && o[arr.column] != null )
      //       res.push(o.id)
      //   }     
      // }
      // else if (arr.comparison.toUpperCase() == "IS_NN") {
      //   //不为空
      //   for (let o of this.page) {
      //     //为空的存进去
      //     if (o[arr.column] == "" || o[arr.column] == null )
      //       res.push(o.id)
      //   }
      // }
      return res
    },
    getData() {
      sessionService.querySession().then(res => {
        if (res.status == 200) {
          this.page = res.data
          // for(let o of this.page)
          //   o.loginDuration = this.loginDuration(o.loginTime)
          for (let i = 0; i < this.page.length; i++)
            this.$set(this.page, i, { ...this.page[i], loginDuration: this.loginDuration(this.page[i].loginTime) })
          this.pageCopy = this.page.slice();
          //这里修改获取当前所有账户id和登录ip
          this.config.total = this.page.length;
        } else {
          this.$message.error(res.message);
        }
      })
    },
    //参数是登录时间，返回的是登录时长
    loginDuration(temp) {
      // `this` 指向 vm 实例
      //Uinix时间戳，代表的意义是从自 1970 年 1 月 1 日（00:00:00 GMT）以来的秒数

      let time = parseInt(new Date().getTime());
      //多少秒
      let now = Math.floor((time - temp) / 1000);
      let h = 0;
      let m = 0;
      let s = 0;
      if (now < 60) {
        s = now
        //debugger
      } else if (3600 > now && now >= 60) {
        m = Math.floor(now / 60)
        s = (now - m * 60)
        //debugger
      } else if (now >= 3600) {
        h = Math.floor(now / 3600)
        m = Math.floor((now - h * 3600) / 60)
        s = now - h * 3600 - m * 60
        //debugger
      }
      //console.log(h,m,s,temp)
      //debugger
      return (h + "时" + m + "分" + s + "秒")
    },

    sessionExit(row) {
      this.$confirm('确认退出吗?', '提示', {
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
            location.reload()
          } else {
            this.$message({
              message: '退出失败:' + res.message,
              type: 'error'
            });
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
          message: '请至少选择一条记录，再批量删除',
          type: 'warning'
        });
        return
      }

      this.$confirm('确认删除吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.multipleSelection = selection.map(item => item.id);
        sessionService.deleteSession(this.multipleSelection).then(res => {
          if (res.status === 200) {
            this.$message({
              message: '删除成功',
              type: 'success'
            });
            location.reload()
          } else {
            this.$message({
              message: '删除失败:' + res.message,
              type: 'error'
            });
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
      this.loadPage();
    },
    onFilterSearch() {
      this.loadPage();
    },
    addFilter() {
      this.search.filters.push({ column: "", comparison: "EQ", params: "", condition: "AND" });
      //this.search.filters.push({ column: "", comparison: "EQ", params: "",paramsFR: "",paramsBC: "",paramsArr: [], condition: "AND" });
    },
    delFilter(index) {
      this.search.filters.splice(index, 1);
    },
    onSortChange(sort) {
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
      let config = {
        pageNum: this.config.pageNum || 1,
        pageSize: this.config.pageSize || 10,
        filters: [],
        order: "",
      }
      if (this.search.columns != null && this.search.columns.length > 0) {
        if (this.search.mode == "keywords") {
          if (!this.isNullOrBlank(this.search.keywords)) {
            for (let col of this.search.columns) {
              config.filters.push({ column: col.value, comparison: "like", params: this.search.keywords, condition: "or" });
            }
            // config.condition = "or";
          }
        } else {
          for (let ft of this.search.filters) {
            if (!this.isNullOrBlank(ft.column) && !this.isNullOrBlank(ft.comparison)) {
              config.filters.push(JSON.parse(JSON.stringify(ft)));
              // if(ft.paramsFR != undefined && ft.paramsBC != undefined && (ft.paramsFR != "" || ft.paramsBC != "") && ft.comparison == "BT"){
              //   ft.params = ft.paramsFR+','+ ft.paramsBC            
              // }
              // if(ft.paramsArr !== undefined && ft.paramsArr.length != 0 && (ft.comparison == "IN" || ft.comparison == "N_I")){
              //   ft.params = JSON.stringify(ft.paramsArr)
              // }
              // let newobj = { ...ft }
              // delete newobj.paramsFR
              // delete newobj.paramsBC
              // delete newobj.paramsArr
              //config.filters.push(JSON.parse(JSON.stringify(newobj)));
            }
          }
        }
      }
      if (this.sort != null) {
        config.sort = this.sort;
      }
      //修改  this.$emit("load", config);
      this.loadPageConfig()
    },
    changeHandle(index) {
      //介于和在列表中的paramsFR等暂时不清空
      this.search.filters[index].params = ""
    }
  },
  watch: {
    "search.mode": {
      handler(val) {
        if (val == "keywords") {
          this.search.filters.splice(0, this.search.filters.length);
        } else {
          this.search.filters.push({ column: "", comparison: "EQ", params: "", condition: "AND" });
          this.search.keywords = "";
        }
      }
    }
  },
  // ####### HITE-MAIN-TABLE ##########
};