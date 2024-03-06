import IndustrialScreenBasePanel from "@/app/home/industrialScreen/basePanel/index.vue";
import industrialScreenResourceTypePie from "./typePie/index.vue";
import industrialScreenService from '@/api/home/industrialScreenService.js';

export default {
  name: "industrialScreenResourceCount",
  components: {IndustrialScreenBasePanel, industrialScreenResourceTypePie},
  props: {
    tabChangeSeconds: {
      type: Number,
      default: 15
    },
    config: {
      type: Object,
      default: () => {
        return {
          title: "资源统计",
          tabs: ['设备', 'IP'],
          resourceCountResourceClass: ["network", "host", "webcam", "plc"],
          resourceCountChartColors: ['#2E78D7', '#44DA81', '#57C1C8', '#EFB841'],
          ipCountChartColors: ['#52BC47', '#F84040', '#7E7E7E'],
        }
      }
    }
  },
  data() {
    return {
      currentTabIndex: null,
      resourceCountData: [],
      ipCountData: [],
    }
  },
  computed: {},
  mounted() {

  },
  methods: {
    onApplyTabChange(nextTabIndex) {
      if (nextTabIndex === 0) {
        this.loadResourceCount().then(() => {
          this.$refs.basePanel.changeTab();
          this.currentTabIndex = nextTabIndex;
          this.$nextTick(() => {
            this.$refs.devicePanel.updateChart();
          })
        });
      } else {
        this.loadIpCount().then(() => {
          this.$refs.basePanel.changeTab();
          this.currentTabIndex = nextTabIndex;
          this.$nextTick(() => {
            this.$refs.ipPanel.updateChart();
          })
        });
      }
    },
    loadResourceCount() {
      return industrialScreenService.queryResourceCount({
        resource: this.config.resourceCountResourceClass,
        properties: "resource,workingState"
      }).then(res => {
        if (res.status === 200) {
          this.resourceCountData = res.data.sort(
            (a, b) => this.config.resourceCountResourceClass.indexOf(a.name) - this.config.resourceCountResourceClass.indexOf(b.name)
          ).map((a, index) => {
            return {
              color: this.config.resourceCountChartColors[index],
              value: a.count,
              label1: a.label,
              label2: a.count,
              label3: '在线' + a.workingState
            }
          });
        }
      });
    },
    loadIpCount() {
      return industrialScreenService.queryIpCount().then(res => {
        if (res.status === 200) {
          this.ipCountData = [
            {
              color: this.config.ipCountChartColors[0],
              value: res.data.onlineCount,
              label1: '在线',
              label2: res.data.onlineCount,
              label3: this.percent(res.data.onlineCount, res.data.total)
            },
            {
              color: this.config.ipCountChartColors[1],
              value: res.data.offlineCount,
              label1: '离线',
              label2: res.data.offlineCount,
              label3: this.percent(res.data.offlineCount, res.data.total)
            },
            {
              color: this.config.ipCountChartColors[2],
              value: res.data.unknownCount,
              label1: '未知',
              label2: res.data.unknownCount,
              label3: this.percent(res.data.unknownCount, res.data.total)
            }
          ];
        }
      });
    },
    percent(a, total) {
      return (total === 0 ? 0 : Math.floor(a / total * 100)) + '%';
    }
  },
  destroyed() {

  },
}
