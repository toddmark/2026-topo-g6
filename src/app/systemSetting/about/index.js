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
        tableHeight: undefined,
        columns: [{ name: "resourceClass", label: "节点类型", type: 'meta', search: false },
        { name: "used", label: "使用点数" }],
        stripe: false,
      },
      version: PRO_VERSION
    };
  },
  mounted() {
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
      this.table = [
        {
          resourceClass: 'Network',
          used: 30
        },
        {
          resourceClass: 'Host',
          used: 24
        },
        {
          resourceClass: 'Link',
          used: 33
        },
        {
          resourceClass: 'Subnet',
          used: 60
        },
        {
          resourceClass: 'Switch',
          used: 30
        },
        {
          resourceClass: 'webcam',
          used: 24
        },
        {
          resourceClass: 'Hirschmann',
          used: 33
        },
        {
          resourceClass: 'Sub3OneDatanet',
          used: 60
        },
        {
          resourceClass: 'kyland',
          used: 33
        },
        {
          resourceClass: 'moxa_switch',
          used: 60
        },
        {
          resourceClass: 'hiscom',
          used: 33
        },
        {
          resourceClass: 'cisco',
          used: 60
        },
      ]
      this.$nextTick(() => {
        this.resizeTableHeight()
      })
    }
  },
};