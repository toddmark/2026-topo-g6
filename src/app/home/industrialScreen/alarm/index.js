import IndustrialScreenBasePanel from "@/app/home/industrialScreen/basePanel/index.vue";
import industrialScreenService from '@/api/home/industrialScreenService.js';
import moment from 'moment';

export default {
  name: "industrialScreenAlarm",
  components: {IndustrialScreenBasePanel},
  props: {
    config: {
      type: Object,
      default: () => {
        return {
          dataRefreshSeconds: 15,
          dataChangeSeconds: 3,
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
      isReady: false,
      playList: [],
      startIndex: 0
    }
  },
  mounted() {
    this.loadData();
  },
  methods: {
    alarmItemBgUrl(item){
      return require("@static/images/industrialScreen/alarm"+item.alarmLevel+"_item_bg.png");
    },
    levelCountBgUrl(value){
      return require("@static/images/industrialScreen/alarm"+value+"bg.svg");
    },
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
      industrialScreenService.queryAlarms({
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
        } else {
          return Promise.reject(res.message);
        }
      });
    }
  },
  beforeDestroy() {

  },
}
