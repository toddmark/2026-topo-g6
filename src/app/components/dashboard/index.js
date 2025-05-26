import dashboardService from '@/api/home/dashboard/dashboardService.js';
import Vue from "vue";
import { GridLayout, GridItem } from "vue-grid-layout"
const files = require.context('@/app/home/dashboard/widget/', true, /chart.vue/);

export default {
  name: 'dashboardMeta',
  props: {
    dashboardName: null,
    inSight: {
      type: Boolean,
      default: true
    },
    params: {
      type: Object,
      default: null
    },
    type: {}
  },
  components: {
    GridLayout,
    GridItem,
  },
  computed: {
  },
  data() {
    return {
      dashboardType: this.type,
      currItem: null,
      rowHeight: 4,
      widgets: [],
      boardName: this.dashboardName,
      dashboardMetaId: this.randomName(12),
      showWdList: true,
      dashboardId: null,
      panelSumIndialog: false,
    }
  },
  activated() {
    for (let w of this.widgets) {
      this.$set(w, 'zoom', false)
    }
    let dashboardContainer = null
    if (this.params && this.params.resourceId != null) {
      dashboardContainer = document.querySelector('#performance-detail' + this.params.resourceId)
    }
    if (!dashboardContainer) {
      dashboardContainer = document.querySelector('#dm' + this.dashboardMetaId)
    }
    const ele = dashboardContainer.querySelectorAll('.widget-item')
    if (ele && ele.length > 0) {
      ele.forEach(e => {
        e.parentNode.removeChild(e)
      })
    }
    this.showWdList = true
  },
  deactivated() {
    this.showWdList = false
  },
  created() {
    this.load()
    this.init()
  },
  mounted() {
  },
  watch: {
    dashboardName(v) {
      this.boardName = v
      this.init()
    }
  },
  methods: {
    initialResize() {
      if (this.widgets && this.widgets.length > 0 && this.showWdList) {
        if (this.$refs.gridLayout) {
          this.$refs.gridLayout.resizeEvent(); // 重新布局
        }
      }
    },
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
    init() {
      if (this.boardName != null && this.boardName != '') {
        this.handleItem(this.boardName)
          .finally(() => {
            this.initialResize()
          })
      }
    },
    handleItem(name) {
      return dashboardService.queryDashboardByName(name).then(res => {
        if (res.status == 200) {
          this.checkPanelItems();
          if (res.data) {
            this.currItem = res.data
            this.dashboardId = res.data.id
            if (this.currItem && this.currItem.widgets) {
              this.widgets = this.currItem.widgets
              for (let w of this.widgets) {
                Object.assign(w.config, this.config)
                this.$set(w, 'zoom', false)
                w.i = w.name + this.randomName(16);
                this.$set(w, 'w', w.width)
                this.$set(w, 'h', w.height)
              }
            }
          } else {
            this.$message({
              message: '仪表盘被删除',
              type: 'warning',
            });
            return
          }
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    refreshWidget(item) {
      if (item.config.hasSetting && !item.busy) {
        this.$refs[item.i][0].refreshChart()
      }
    },
    isBusy(item, val) {
      this.$set(item, 'busy', val)
    },
    zoomWidget(item) {
      item.zoom = !item.zoom
      const ele = document.querySelectorAll('.widget-item' + item.i)
      if (ele && ele.length > 0) {
        ele.forEach(e => {
          e.parentNode.removeChild(e)
        })
      }
      if (item.zoom) {
        let dashboardContainer = null
        if (this.params && this.params.resourceId != null) {
          dashboardContainer = document.querySelector('#performance-detail' + this.params.resourceId)
        }
        if (!dashboardContainer) {
          dashboardContainer = document.querySelector('#dm' + this.dashboardMetaId)
        }
        dashboardContainer.appendChild(ele[0])
      } else {
        const gridItem = document.querySelector('#grid-item' + item.i)
        gridItem.appendChild(ele[0])
      }
    },

    checkPanelItems() {
      if (this.$$dialogOpen) {
        const containerDom = this.$el;
        // nextTick not work
        setTimeout(() => {
          let items = containerDom.getElementsByClassName('vue-grid-item');
          items = Array.from(items).filter(item => item.checkVisibility());
          if (items.length <= 1) {
            this.panelSumIndialog = false;
          } else {
            this.panelSumIndialog = true;
          }
        }, 200)
      } else {
        this.panelSumIndialog = true;
      }
    }
  }
};
