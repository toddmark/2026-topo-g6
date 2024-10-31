import {queryOnlineRate} from "@/app/wideScreen/zjm/utils/request.js";
import {getArray} from "@/utils";

export default {
  name: "OnlineRateDialog",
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
        height: 480,
        columns:[
          { name: "metaClass", label: "资源类型", type:"meta",  width:80,search: false, sortable: false},
          { name: "label", label: "资源名称", width:120,search: false, sortable: false},
          { name: "ip", label: "管理IP", type: 'ip', width:100 ,search: false, sortable: false},
          { name: "onlineRate", label: "在线率", type: 'template', width:200 ,search: false, sortable: false},
        ],
      }
    };
  },
  mounted() {
    this.$nextTick(() => {
      this.refresh();
    });
  },
  methods: {
    close() {
      this.$emit("close");
    },
    refresh() {
      this.loading = true;
      queryOnlineRate(this.name).then(res=>{
        if (res.status === 200) {
          this.tableValues = getArray(res.data);
        }else{
          this.$errorTip(res.message);
        }
        this.loading = false;
      });
    }
  },
};
