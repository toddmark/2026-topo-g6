import { watch } from "vue";
import { LLDP_STATE } from "../../utils/constant";
import deviceLinkService from "@/api/monitor/deviceLinkService";

export default {
  name: "DrawerList",
  props: {
    drawerList: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      tableData: [],
      allChecked: false,
      translateChecked: true,
      infoMode: 'full',
      LLDP_STATE: LLDP_STATE,
    };
  },
  computed: {
  },
  watch: {
    drawerList: {
      handler(newVal, oldVal) {
        this.tableData = newVal;
      },
      deep: true
    }
  },
  mounted() {
    // 组件挂载时手动初始化tableData，确保即使drawerList在挂载前就有数据也能正确显示
    this.tableData = this.drawerList;
  },
  methods: {
    handleCheckAll(val) {
      this.tableData.forEach(item => {
        item.checked = val;
      });
    },
    handleTranslateCheck(val) {
      this.tableData.forEach(item => {
        item.translateChecked = val;
      });
    },
    handleAddClick(item = null) {
      this.$emit('changeLoading', true);
      const params = [];
      if (item && item.id) {
        params.push(item._data);
      } else {
        this.tableData.forEach(item => {
          if (item.checked) {
            params.push(item._data);
          }
        });
      }
      deviceLinkService.fastLink(params).then(res => {
        if (res.success) {
          this.$message({
            message: '添加成功',
            type: 'success'
          });
        }
        this.$emit('changeLoading', false);
      });
    }
  }
};
