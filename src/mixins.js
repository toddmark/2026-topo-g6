import Vue from 'vue';
import JSONUtils from '@/utils/JSONUtils';
import utils from '@/utils/utils';
//import dictionaryService from './api/systemSetting/dictionary/dictionaryService';
// 全局混入，关闭tab时清除组件缓存
Vue.mixin({
  beforeRouteLeave(to, from, next) {
    //console.log("leave to", to);
    localStorage.setItem('lastView', window.location.origin + window.location.pathname + '#' + to.fullPath)
    if (to.query == null) {
      this.$set(to, "query", {});
    }
    if (to.params == null) {
      this.$set(to, "params", {});
    }
    if (to.meta.selectable == false) {
      return;
    }
    //console.log("next");
    next();
  },
  beforeRouteEnter(to, from, next) {
    //console.log("enter to", to);
    next();
  },
  // created(){
  //   this.getAllDictionary()
  // },
  data() {
    return {
      $pageDirty: false,
      dirtyInfo: "页面有未保存的更改，确定要离开么?"
    }
  },
  computed: {
  },
  methods: {
    $toPage(to, close) {
      if (typeof to === "string") {
        to = { name: to };
      }
      if (to.query == null) {
        this.$set(to, "query", {});
      }
      if (to.params == null) {
        this.$set(to, "params", {});
      } 
      if (close) {
        if (this.$pageDirty == true) {
          this.$confirm(this.dirtyInfo, "提示", {
            cancelButtonClass: "el-button--mini",
            confirmButtonClass: "el-button--mini",
            cancelButtonText: "取 消",
            confirmButtonText: "确 定",
            type: "warning"
          }).then(() => {
            this._switchPage(to);
          }).catch(err => {
          });
        } else {
          this._switchPage(to);
        }
      } else {
        this.$router.push(to);
      }
    },
    _switchPage(to) {
      let rt = this.$route;
      this.$deleteStore(rt);
      let appMain = this.findAppMain(this.$parent); // TODO 此方法获取不到appMain
      this.$deleteCache(rt.path, appMain);
      this.$router.push(to);
    },
    findAppMain(vc) {
      if (vc.myName == "appMain") {
        return vc;
      }
      if (vc.$parent != null) {
        return this.findAppMain(vc.$parent);
      } else {
        return null;
      }
    },
    $closeCurrent(callback) { // 关闭当前页，地址栏就是本页面
      if (this.$pageDirty) {
        this.$confirm(this.dirtyInfo, "提示", {
          cancelButtonClass: "el-button--mini",
          confirmButtonClass: "el-button--mini",
          cancelButtonText: "取 消",
          confirmButtonText: "确 定",
          type: "warning"
        }).then(() => {
          this.$deleteStore(this.$route);
          callback && callback()
        }).catch(err => {
        });
      } else {
        this.$deleteStore(this.$route);
        callback && callback()
      }
    },
    $closePage(routeInfo, callback) { // 关闭页面，不一定当前页面就是当前页
      if (this.$pageDirty) {
        this.$confirm(this.dirtyInfo, "提示", {
          cancelButtonClass: "el-button--mini",
          confirmButtonClass: "el-button--mini",
          cancelButtonText: "取 消",
          confirmButtonText: "确 定",
          type: "warning"
        }).then(() => {
          this.$deleteStore(routeInfo);
          callback && callback()
        }).catch(err => {
        });
      } else {
        this.$deleteStore(routeInfo);
        callback && callback()
      }
    },
    $refreshPage() {
      let view = {}
      this.$store.state.tagsView.visitedViews.forEach((item, index) => {
        if (item.path == this.$route.path) {
          view = item;
        }
      });
      this.$store.dispatch("tagsView/refreshSelectedTag", view).then(() => {
        this.$store.dispatch("tagsView/delCachedView", view).then(() => {
          const { fullPath } = view;
          this.$router.push({
            path: "/redirect" + fullPath
          });
        });
      });
    },
    $deleteStore(rt) {
      let vvs = this.$store.state.tagsView.visitedViews;
      for (let i = 0; i < vvs.length; i++) {
        if (vvs[i].path === rt.path) {
          vvs.splice(i, 1);
          console.log("vvs deleted");
          break;
        }
      }
      let cvs = this.$store.state.tagsView.cachedViews;
      for (let i = 0; i < cvs.length; i++) {
        if (cvs[i] === rt.name) {
          cvs.splice(i, 1)
          console.log("cvs deleted");
          break
        }
      }
    },
    $deleteCache(path, appMain) {
      if (appMain == null) {
        console.log("no find appMain");
        return;
      }
      let cs = appMain.$children;
      let componentInstance = null;
      for (let c of cs) {
        if (c.$vnode && c.$vnode.parent && c.$vnode.parent.componentInstance && c.$vnode.parent.componentInstance.cache) {
          componentInstance = c.$vnode.parent.componentInstance;
        }
      }
      if (componentInstance == null) {
        return;
      }
      let cache = componentInstance.cache;
      let keys = componentInstance.keys;

      let key = ""
      keys.map(item => {
        if (item.indexOf(path) > -1) {
          key = item;
        }
      })
      if (cache[key]) {
        if (keys.length) {
          var index = keys.indexOf(key);
          if (index > -1) {
            keys.splice(index, 1);
          }
        }
        cache[key].componentInstance.$destroy() // 执行组件的destory钩子函数
        delete cache[key];
        console.log("cache deleted")
      }
    },
    getSessionInfo(name) {
      let str = window.sessionStorage.getItem(name);
      if (str == null || str == "") {
        return null;
      } else {
        try {
          return JSON.parse(str);
        } catch (err) {
          console.log(err);
          return null;
        }
      }
    },
    setSessionInfo(name, info) {
      if (info != null) {
        try {
          let infoStr = JSON.stringify(info);
          sessionStorage.setItem(name, infoStr);
        } catch (err) {
          console.log(err);
        }
      }
    },

    isNullOrBlank(string){
      if(string != null){
        if(string.trim().length > 0){
          return false;
        }
      }
      return true;
    },

    /**
     * 时间戳转化成时长  用于持续时长
     * @param {*} time // 毫秒
     */
    setTime(time) {
      const dateTime = Math.floor(time / 1000);
      let str = "";
      const day = dateTime / 86400 >= 1 ? `${parseInt(dateTime / 86400)}天` : ''
      const hour = dateTime / 3600 >= 1 ? `${parseInt((dateTime % 86400) / 3600)}时` : ''
      const minites = dateTime / 60 >= 1 ? `${parseInt((dateTime % 3600) / 60)}分` : ''
      const seconds = `${dateTime % 60}秒`

      str = day + hour + minites + seconds;

      if (minites != '') {
        str = day + hour + minites;
        return str;
      } else {
        str = seconds;
        return str;
      }

    },

    formatDate(time, format) {
      return this.formatTime(time, format);
    },

    formatTime(time, format) {
      if (time == null || time == "") {
        return "";
      }
      if (format == null) {
        format = "yyyy-MM-dd hh:mm:ss";
      }
      return time.Format(format);
    },

    formatNow(format) {
      let time = new Date();
      return this.formatTime(time, format);
    },

    string2date(dateString, addYear) {
      let temp = dateString.split(" ");
      let dateArr = temp[0].split("-");
      let year = parseInt(dateArr[0], 10);
      let month = parseInt(dateArr[1], 10) - 1;
      let day = parseInt(dateArr[2], 10);
      let timeStr;
      if (temp.length == 1) {
        timeStr = "00:00:00";
      } else {
        timeStr = temp[1];
      }
      let timeArr = timeStr.split(":");
      let hour = parseInt(timeArr[0], 10);
      let minute = parseInt(timeArr[1], 10);
      let second = parseInt(timeArr[2], 10);
      if (addYear != null) {
        year = year + addYear;
      }
      let date = new Date(year, month, day, hour, minute, second);
      return date;
    },

    toDate(v) {
      if (v == null || v == "") {
        return null;
      }
      if (typeof v === "string") {
        let str = v.trim();
        if (str == "now") {
          return new Date();
        }
        let tempStrs = str.split(" ");
        let dateStrs = tempStrs[0].split("-");
        let year = parseInt(dateStrs[0], 10);
        let month = parseInt(dateStrs[1], 10) - 1;
        let day = parseInt(dateStrs[2], 10);
        let timeStrs = tempStrs[1].split(":");
        let hour = parseInt(timeStrs[0], 10);
        let minute = parseInt(timeStrs[1], 10);
        let second = parseInt(timeStrs[2], 10);
        let date = new Date(year, month, day, hour, minute, second);
        return date;
      } else {
        let dt = new Date(v);
        return dt
      }
    },

    randomName(length, chars) {
      if (!length) {
        length = 8;
      }
      if (!chars) {
        chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
      }
      let arr = chars.split('');
      var uuid = new Array(length);
      for (var i = 0; i < length; i++) {
        uuid.push(arr[Math.floor(Math.random() * arr.length)]);
      }
      return uuid.join('');
    },

    // 导出blob类型
    exportFile(blob, name, type) {
      let fullName = type == null ? name : name + "." + type;
      if (window.navigator.msSaveBlob) {	//IE以及IE内核的浏览器
        try {
          window.navigator.msSaveBlob(blob, fullName);	//response为接口返回数据，这里请求的时候已经处理了，如果没处理需要在此之前自行处理var data = new Blob([response.data]) 注意这里需要是数组形式的,fileNm就是下载之后的文件名
          // window.navigator.msSaveOrOpenBlob(response, fileNm);	//此方法类似上面的方法，区别可自行百度
        } catch (e) {
          console.log(e);
        }
      }

      var reader = new FileReader();
      reader.readAsDataURL(blob); // 转换为base64，可以直接放入a标签href
      reader.onload = function (e) {
        // 转换完成，创建一个a标签用于下载
        var a = document.createElement("a");
        a.download = fullName;
        a.href = e.target.result;
        $("body").append(a); // 修复firefox中无法触发click
        a.click();
        $(a).remove()
      }
    },

    getSystemConfig() {
      let text = localStorage.getItem('hiteserver');
      return JSON.parse(text);
    },

    getSystemServices() {
      return this.getSystemConfig().services;
    },

    getProductConfig(key, defaultValue) {
      let result = null;
      let text = localStorage.getItem('productconfig');
      let config = JSON.parse(text);
      if (config != null) {
        let arr = key.split(".");
        let current = config;
        for (let k of arr) {
          if (current != null) {
            current = current[k];
          }
        }
        result = current;
      }
      if (result == null) {
        return defaultValue;
      } else {
        return result;
      }
    },

    JSONSafeParse(str) {
      return JSONUtils.safeParse(str);
    },
    JSONSafeStringify(obj) {
      return JSONUtils.safeStringify(obj);
    },
    copyObject(obj) {
      return utils.copy(obj);
    },
    // getAllDictionary(){
    //   console.log("进来：")
    //   //dictionaryService.cacheDictionary();
    //   // const dicObj = {}
    //   // res.data.forEach(dic => {
    //   //   dicObj[dic.identify] = dic
    //   // })
    //   // localStorage.setItem('dictionary', JSON.stringify(dicObj))
    //   const dictionaryCache = JSON.parse(localStorage.getItem('dictionary'))
    //   console.log("数据字典是：")
    //   console.log(dictionaryCache)
    // },
    // $getDict(key){
    //   const dictionaryCache = JSON.parse(localStorage.getItem('dictionary'))
    //   console.log("数据字典是：")
    //   console.log(dictionaryCache)

    //   if (typeof key === "string") {
    //     return dictionaryCache[key]
    //   }

    //   return dictionaryCache[key]
      
    // }

  },
})
