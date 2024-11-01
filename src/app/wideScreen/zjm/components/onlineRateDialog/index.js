import {queryOnlineRate} from "@/app/wideScreen/zjm/utils/request.js";
import {getArray} from "@/utils";
import Pagination from "@/utils/pagination";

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
        columns:[
          { name: "metaClass", label: "资源类型", type:"meta",  width:150, widthFixed: true,search: false, sortable: false},
          { name: "label", label: "资源名称", width:120,search: false, sortable: false},
          { name: "ip", label: "管理IP", type: 'ip', width:140 , widthFixed: true,search: false, sortable: false},
          { name: "onlineRate", label: "在线率", type: 'template', width:200, widthFixed: true ,search: false, sortable: false},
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
      queryOnlineRate(this.name).then(res=>{
        if (res.status === 200) {
          this.pager.setList({ list: getArray(res.data) });
          this.$refs.table.reloadData();
        }else{
          this.$errorTip(res.message);
        }
        this.loading = false;
      });
    }
  },
};
