import IndustrialScreenBasePanel from "@/app/home/industrialScreen/basePanel/index.vue";
import industrialScreenResourceTypePie from "./typePie/index.vue";
import industrialScreenService from '@/api/home/industrialScreenService.js';

export default {
  name: "industrialScreenResourceCount",
  components: {IndustrialScreenBasePanel, industrialScreenResourceTypePie},
  props: {
    config: {
      type: Object,
      default: () => {
        return {
          tabChangeSeconds: 60,
          title: "资源统计",
          tabs: ['设备', 'IP'],
          resourceCountResourceClass: ["network", "host", "webcam", "plc"],
          resourceCountChartColors: ['#2E78D7', '#44DA81', '#57C1C8', '#EFB841'],
          ipCountChartColors: ['#52BC47', '#F84040', '#7E7E7E'],
        }
      }
    },
    showTab: {
      type: Boolean,
      default: true,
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
        }).catch(()=>
          this.$refs.basePanel && this.$refs.basePanel.changeTabFailed()
        )
      } else {
        this.loadIpCount().then(() => {
          this.$refs.basePanel.changeTab();
          this.currentTabIndex = nextTabIndex;
          this.$nextTick(() => {
            this.$refs.ipPanel.updateChart();
          })
        }).catch(()=>
          this.$refs.basePanel && this.$refs.basePanel.changeTabFailed()
        );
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
        } else {
          return Promise.reject(res.message);
        }
      });
    },
    loadIpCount() {
      return industrialScreenService.queryIpCount().then(res => {
        if (res.status === 200) {
          let p = this.percent(res.data.onlineCount, res.data.offlineCount, res.data.unknownCount);
          this.ipCountData = [
            {
              color: this.config.ipCountChartColors[0],
              value: res.data.onlineCount,
              label1: '在线',
              label2: res.data.onlineCount,
              label3: p[0]
            },
            {
              color: this.config.ipCountChartColors[1],
              value: res.data.offlineCount,
              label1: '离线',
              label2: res.data.offlineCount,
              label3: p[1]
            },
            {
              color: this.config.ipCountChartColors[2],
              value: res.data.unknownCount,
              label1: '未知',
              label2: res.data.unknownCount,
              label3: p[2]
            }
          ];
        } else {
          return Promise.reject(res.message);
        }
      });
    },
    percent(a, b, c) {
      let total = a + b + c;
      if (total === 0) {
        return ['0%', '0%', '0%'];
      }
      //floor确保不会出现四舍五入出现100
      let ap = Math.floor(a / total * 1000)/10;
      let bp = Math.floor(b / total * 1000)/10;
      let cp = Math.floor(c / total * 1000)/10;
      if (ap + bp + cp < 100) {  //保证和为100
        if(ap>=bp && ap>=cp){
          ap = 100 -bp -cp;
        }else if(bp>=ap && bp>=cp){
          bp = 100 -ap -cp;
        }else{
          cp = 100 -ap -bp;
        }
      }
      return [this.p(ap),this.p(bp),this.p(cp)];
    },
    p(a){
      if(a<0.1){
        return "小于0.1%";
      }else{
        return a.toFixed(1)+"%";
      }
    }
  },
  beforeDestroy() {

  },
}
