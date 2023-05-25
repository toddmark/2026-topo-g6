import aboutService from "@/api/systemSetting/about/aboutService.js";
export default {
  name: 'about',
  computed: {
  },
  created() {
    this.getData();
  },
  data() {
    return {
      table: [],
      tableConfig: {
        selectMode: "null",
        columns: [{ name: "nodeType", label: "节点类型"},
        { name: "Authorized", label: "授权点数"},
        { name: "used", label: "已用点数" },
        { name: "remain", label: "剩余点数"}],
        stripe: false,
        hideEmptyImg: true
      },
      version: PRO_VERSION
    };
  },
  mounted() {
    this.$nextTick(this.resizeTableHeight)
    window.addEventListener('resize', this.resizeTableHeight)
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.resizeTableHeight)
  },
  methods: {
    resizeTableHeight() {
      const tableHeight = document.querySelector('.table-col').offsetHeight
      this.tableConfig.tableHeight = tableHeight
    },
    getData() {
      aboutService.queryAbout().then(res => {
        if (res.status === 200) {
          this.table = res.data ? res.data : {}
        } else {
          this.$message.error(res.message);
        }
      })
    }
  },
};