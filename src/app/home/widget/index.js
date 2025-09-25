import widgetService from '@/api/home/widget/widgetService.js';
import Vue from "vue";
const files = require.context('@/app/home/dashboard/widget/', true, /setting.vue|chart.vue/);

export default {
  name: 'widget',
  components: {
  },
  computed: {
    dialogPreviewTitle() {
      const titles = [];

      titles.push(`预览面板`);

      if (this.previewLabel) {
        titles.push(this.previewLabel);
      }

      return titles.join(" - ");
    },
  },
  data() {
    return {
      tableConfig: {
        selectMode: "null",
        columns: [
          { name: "label", label: "面板名称", width: 120 },
          { name: "description", label: "描述", width: 150, sortable: false },
          { name: "version", label: "版本", width: 100, widthFixed: true },
          { name: "flag", label: "标记", type: "enum", enum: "system_flag", width: 80, widthFixed: true, hideQuickFilter: true },
          { name: "updatedTime", label: "更新时间", type: Date, width: 180, widthFixed: true },
        ],
        operation: {
          width: 60,
          actions: [
            { name: "preview", label: "预览", icon: "&#xe669;", permission: "index:widget:view", act: this.widgetPreview }
          ]
        },
        sort: { column: 'updatedTime', order: 'desc' },
      },
      page: [],
      dialogPreviewVisible: false,
      chartName: '',
      previewId: '',
      previewLabel: '',
      currStep: 'showSetting',
      dashboardType: 'dashboard',
      chartData: null
    }
  },
  created() {
    this.load()
  },
  methods: {
    load() {
      for (let src of files.keys()) {
        src = src.slice(2)
        const names = src.split('/')
        const name = names[0] + names[1][0].toUpperCase() + names[1].slice(1, names[1].length - 4)
        this.registComponent(name, src)
      }
    },
    registComponent(name, src) {
      const path = (resolve) => require([`@/app/home/dashboard/widget/${src}`], resolve);
      Vue.component(name, path);
    },
    getWidgetList(config) {
      widgetService.queryWidgetList(config).then(res => {
        if (res.status == 200) {
          this.page = res.data.rows
          this.tableConfig.total = res.data.total
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    widgetPreview({ id, name, label }) {
      this.previewId = id
      this.previewLabel = label
      this.chartName = name
      this.currStep = 'showSetting'
      this.dialogPreviewVisible = true
    },
    showChart() {
      if (this.currStep === 'showSetting') {
        this.$refs[this.chartName + 'Setting'].getForm(data => {
          if (!data) {
            return
          }
          this.chartData = data
          this.currStep = 'showChart'
        })
      } else {
        this.dialogPreviewVisible = false
      }
    }
  },
};
