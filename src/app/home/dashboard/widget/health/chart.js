import resourceHealthSettingService from "@/api/monitor/resourceHealthSettingService";
import turnPage from "@/app/home/components/turn-page/index.vue";
import normalImage from "./lottie/normal.json"
import warningImage from "./lottie/warning.json"
import criticalImage from "./lottie/critical.json"
import unknownImage from "./lottie/unknown.json"
import offlineImage from "./lottie/offline.json"
import HiteCol from "@/components/hite/col/main.vue";
import noData from "@/app/home/components/no-data"
// import '../../../../../app/dev/health/mock.js';

export default {
  name: 'healthChart',
  components: {
    HiteCol,
    turnPage,
    noData
  },
  props: {
    settingData: {
      type: Object
    },
    params: {
      type: Object,
      default: null
    }
  },
  data() {
    return {
      imageJsonMap: {
        'normal': {jsonData: normalImage, color: '#52BC47'},
        'warning': {jsonData: warningImage, color: '#F88240'},
        'critical': {jsonData: criticalImage, color: '#F84040'},
        'unknown': {jsonData: unknownImage, color: '#44B2FF'},
        'offline': {jsonData: offlineImage, color: '#7E7E7E'}
      },
      busy: false,
      form: {
        fitnessStatus: "normal",
        alarmMap: {
          "1": 0,
          "2": 0,
          "3": 0,
          "4": 0,
          "5": 0
        }
      },
      alarmList: this.$store.getters.dictionaryInfo['monitor_detector_level'].options.slice().sort(function (a, b) {
        return parseInt(b.value) - parseInt(a.value);
      }),
      fitnessStatusList: JSON.parse(JSON.stringify(this.$store.getters.dictionaryInfo['resource_fitness_status'].options)),
      errorMsg:"未获取到资源信息",
      isBeeper: false,
    }
  },
  created() {
    this.alarmList.forEach(op => op.color = this.__getAlarmLevelColorValue(op.value));
    if (this.params != null && this.params != '') {
      if (this.params.resourceId != null && this.params.resourceId != '') {
        this.settingData.resourceId = [this.params.resourceId]
      }
    }
    this.refreshChart()
  },
  computed: {
    imageJson() {
      return this.imageJsonMap[this.form.fitnessStatus];
    }
  },
  methods: {
    formatResult(result) {
      if (!result) {
        return "--";
      }
      if(result+""==="0.0" || result+""==="0.00" || result+""===".0" || result+""===".00"){
        return "0";
      }
      return result;
    },
    refreshChart() {
      if (this.settingData.resourceId && this.settingData.resourceId > 0) {
        this.isBusy(true)
        resourceHealthSettingService.getResourceFitness(this.settingData.resourceId).then(res => {
          if (res.status === 200) {
            this.form = res.data;
            this.form.fitnessStatus = this.form.fitnessStatus || "unknown";
            //链路的提示要求与设备不一样
            if(["Link","PhysicalLink"].includes(this.form.metaClass)){
              let linkList = ["链路的各项指标正常","链路可能存在非严重性异常","链路出现关键性故障或性能严重下降，可能影响到网络服务的稳定性和可用性","链路状态无法获取或者通讯中断，无法确定其健康状况","链路断开或者链接设备处于离线状态"];
              this.fitnessStatusList.forEach((item,index)=> item.description=linkList[index])
            } else if (
              ["database", "middleware"].some((metaClass) =>
                this.__isMeta(this.form.metaClass, metaClass)
              )
            ) {
              let dbList = [
                "应用的各项功能正常运作",
                "应用可能存在非严重性异常",
                "应用出现关键性故障或性能严重下降，可能影响到网络服务的稳定性和可用性",
                "应用状态无法获取或者通讯中断，无法确定其健康状况",
                "应用未连接到网络或者处于关闭状态",
              ];
              this.fitnessStatusList.forEach(
                (item, index) => (item.description = dbList[index])
              );
            }
          } else {
            this.errorMsg = res.message;
          }
          this.isBusy(false)
          this.isBeeper = true
        });
      }
    },
    isBusy(val) {
      this.busy = val
      this.$nextTick(() => {
        this.$emit('isBusy', val);
      });
    },
    getFitnessStatusColor(status) {
      return this.imageJsonMap[status].color;
    },
    percentToNumber(percentStr) {
      // 移除百分号
      const numberStr = percentStr.replace('%', '');
      return parseInt(numberStr * 100) / 100
    }
  },
};
