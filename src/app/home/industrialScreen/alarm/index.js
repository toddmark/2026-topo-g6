import IndustrialScreenBasePanel from "@/app/home/industrialScreen/basePanel/index.vue";
import industrialScreenService from '@/api/home/industrialScreenService.js';
import level1Json from "./1.json";
import level2Json from "./2.json";
import level3Json from "./3.json";
import level4Json from "./4.json";
import level5Json from "./5.json";

export default {
  name: "industrialScreenAlarm",
  components: {IndustrialScreenBasePanel},
  props: {
    dataRefreshSeconds: {
      type: Number,
      default: 15
    },
    dataChangeSeconds: {
      type: Number,
      default: 3
    },
    config: {
      type: Object,
      default: () => {
        return {
          title: '当前告警'
        }
      }
    }
  },
  data() {
    return {
      alarmData: {
        "1": [],
        "2": [],
        "3": [],
        "4": [],
        "5": []
      },
      alarmLevels: this.$store.getters.dictionaryInfo['monitor_detector_level'].options.slice().sort(function (a, b) {
        return parseInt(b.value) - parseInt(a.value);
      }),
      jsonImages:[
        {jsonData:level1Json},{jsonData:level2Json},{jsonData:level3Json},{jsonData:level4Json},{jsonData:level5Json}
      ],
      dataRefreshHandler: null,
      isReady:false,
      playList:[],
      startIndex:0
    }
  },
  mounted() {
    this.loadData();
    this.dataRefreshHandler = setInterval(() => this.loadData(), this.dataRefreshSeconds * 1000);
  },
  methods: {
    loadData() {
      this.isReady = false;
      return industrialScreenService.queryAlarms({
        alarmType:"perf,trap,syslog,ip,storm"
      }).then(res => {
        if (res.status === 200) {
          let newAlarmList = res.data[0].alarmList;
          //TODO
          this.playList = newAlarmList;
          this.isReady = true;
        }
      });
    },
    changeData() {

    }
  },
  destroyed() {
    if (this.dataRefreshHandler) {
      clearInterval(this.dataRefreshHandler);
    }
  },
}
