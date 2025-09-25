import IndustrialScreenBasePanel from "@/app/home/industrialScreen/basePanel/index.vue";
import industrialScreenService from '@/api/home/industrialScreenService.js';
import bgJson from "./bg.json"

export default {
  name: "industrialScreenHealth",
  components: {IndustrialScreenBasePanel},
  props: {
    config: {
      type: Object,
      default: () => {
        return {
          tabChangeSeconds:60,
          title: '健康评估统计',
          resourceClass: [
            {name:'network',label:'网络设备'},
            {name:'host',label:'服务器'},
            {name:'Link',label:'链路'},
          ]
        }
      }
    }
  },
  data() {
    return {
      healthDataList: [],
      currentIndex:null,
      nextIndex:null,
      tabs: this.config.resourceClass.map(p=>p.label),
      bgImage:{
        jsonData:bgJson
      },
      isReady:false
    }
  },
  mounted() {

  },
  methods: {
    onApplyTabChange(nextTabIndex) {
      this.nextIndex = nextTabIndex;
      this.loadData().then(() => {
        this.$refs.basePanel.changeTab();
        this.currentIndex = this.nextIndex;
        this.isReady = true;
      }).catch(()=>
        this.$refs.basePanel && this.$refs.basePanel.changeTabFailed()
      );
    },
    loadData() {
      return industrialScreenService.queryHealthCount(this.config.resourceClass[this.nextIndex].name).then(res => {
        if (res.status === 200) {
          this.healthDataList[this.nextIndex] = res.data;
        } else {
          return Promise.reject(res.message);
        }
      });
    },
    getDeviceImage(name) {
      return require("@static/images/industrialScreen/"+name+ ".svg");
    },
  },
  beforeDestroy() {

  },
}
