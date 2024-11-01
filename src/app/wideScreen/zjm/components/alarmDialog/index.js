import {queryAlarm} from "@/app/wideScreen/zjm/utils/request.js";
import {getArray} from "@/utils";
import Pagination from "@/utils/pagination";

export default {
  name: "AlarmDialog",
  components: {},
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    title: {
      type: String,
      default: "",
    },
    name: {
      type: String,
      default: "",
    },
  },
  data() {
    return {
      loading: false,
      tableValues: [],
      tableConfig: {
        selectMode: 'null',
        columns:[
          { name: "metaClass", label: "资源类型", type:"meta", width:150, widthFixed: true, search: false, sortable: false},
          { name: "label", label: "资源名称", width:120, search: false, sortable: false},
          { name: "ip", label: "管理IP", type: 'ip', width:140 , widthFixed: true,search: false, sortable: false},
          { name: "alarmTime", label: "告警时间", type: Date, width: 170, widthFixed: true, search: false, sortable: false },
          { name: "alarmStatus", label: "状态", type: "enum", options:[{label:"已恢复",value:"RECOVER"},{label:"告警中",value:"ALARM"}] , width: 70, widthFixed: true, search: false, sortable: false },
          { name: "duration", label: "持续时长", width: 150, widthFixed: true, search: false, sortable: false },
          {name: "recoverTime", label: "恢复时间", type: Date, width: 170, widthFixed: true, search: false, sortable: false},
        ],
      },
      pager: new Pagination(),
    };
  },
  mounted() {
    this.$nextTick(() => {
      this.refresh();
    });
  },
  methods: {
    refreshDuration() {
      if (this.tableValues && this.tableValues.length > 0) {
        this.tableValues.forEach((item) => {
          this.$set(
            item,
            "duration",
            this.__formatDuration(item.alarmTime, item.recoverTime)
          );
        });
      }
    },

    close() {
      this.$emit("close");
    },
    loadPage(config) {
      const { list, total } = this.pager.getPageList(config);

      this.tableValues = list;
      this.tableConfig.total = total;
    },
    refresh() {
      this.loading = true;
      queryAlarm(this.name).then(res=>{
        if (res.status === 200) {
          this.pager.setList({ list: getArray(res.data) });
          this.$refs.table.reloadData();
          this.refreshDuration();
        }else{
          this.$errorTip(res.message);
        }
        this.loading = false;
      });
    }
  },
};
