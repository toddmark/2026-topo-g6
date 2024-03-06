import IndustrialScreenBasePanel from "@/app/home/industrialScreen/basePanel/index.vue";
import industrialScreenService from '@/api/home/industrialScreenService.js';
import level1Json from "./1.json";
import level2Json from "./2.json";
import level3Json from "./3.json";
import level4Json from "./4.json";
import level5Json from "./5.json";
import moment from 'moment';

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
        "1": 0,
        "2": 0,
        "3": 0,
        "4": 0,
        "5": 0
      },
      alarmLevels: this.$store.getters.dictionaryInfo['monitor_detector_level'].options.slice().sort(function (a, b) {
        return parseInt(b.value) - parseInt(a.value);
      }),
      alarmTypes: this.$store.getters.dictionaryInfo['monitor_detector_type'].options,
      jsonImages: [
        {jsonData: level1Json}, {jsonData: level2Json}, {jsonData: level3Json}, {jsonData: level4Json}, {jsonData: level5Json}
      ],
      dataRefreshHandler: null,
      isReady: false,
      playList: [],
      startIndex: 0
    }
  },
  mounted() {
    this.loadData();
    this.dataRefreshHandler = setInterval(() => this.loadData(), this.dataRefreshSeconds * 1000);
  },
  methods: {
    alarmType(value) {
      return this.alarmTypes.find(t => t.value === value).label;
    },
    dateStr(timestamp) {
      return moment(timestamp).format("YYYY-MM-DD HH:mm:ss");
    },
    loadData() {
      let currentPlayAlarmId = 0; //当前正在播放的告警的id
      if (this.$refs.carousel && this.$refs.carousel.activeIndex > 0) {
        currentPlayAlarmId = this.playList[this.$refs.carousel.activeIndex].id;
      }
      return industrialScreenService.queryAlarms({
        alarmType: "perf,trap,syslog,ip,storm"
      }).then(res => {
        if (res.status === 200) {
          this.alarmData = {"1": 0, "2": 0, "3": 0, "4": 0, "5": 0};
          res.data[0].alarmCount.forEach(i => this.alarmData[i.alarmLevel + ""] = i.count);
          let newPlayList = res.data[0].alarmList.sort((a, b) => b.id - a.id);
          if (JSON.stringify(this.playList) !== JSON.stringify(newPlayList)) { //简单粗暴的判断下告警是否有变化，有的话更新滚动列表
            this.playList = newPlayList;
            this.startIndex = 0;
            for (let i = 0; i < this.playList.length; i++) {  //找到继续播放的位置
              if (newPlayList[i].id <= currentPlayAlarmId) {
                this.startIndex = i;
                break;
              }
            }
            this.isReady = false;
            this.$nextTick(() => this.isReady = true);
          }
        }
      });
    }
  },
  destroyed() {
    if (this.dataRefreshHandler) {
      clearInterval(this.dataRefreshHandler);
    }
  },
}
