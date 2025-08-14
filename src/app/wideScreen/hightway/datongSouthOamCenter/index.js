import ResizeObserverUtil, {
  widthChangingCondition,
} from "@/utils/resizeObserverUtil.js";
import {
  $designWidth,
  $designHeight,
  $scaleMode,
  getDefaultConfig,
} from "./utils/config";
import { queryData } from "./utils/request";
import HorizontalBar from "../components/horizontalBar/index.vue";
import ThreeBars from "../components/threeBars/index.vue";
import AlarmCount from "../components/alarmCount/index.vue";
import SamplingTable from "../components/samplingTable/index.vue";
import StatusCircle from "../components/statusCircle/index.vue";
import FaultTop5 from "../components/faultTop5/index.vue";
import MonthFaults from "../components/monthFaults/index.vue";
import MapPath from "./components/mapPath/index.vue";

export default {
  name: "DatongSouthOamCenter",
  components: {
    HorizontalBar,
    ThreeBars,
    AlarmCount,
    SamplingTable,
    StatusCircle,
    FaultTop5,
    MonthFaults,
    MapPath,
  },
  data() {
    return {
      containerWidth: 0,
      containerHeight: 0,
      containerMarginLeft: 0,
      containerScaleX: 1,
      containerScaleY: 1,
      resizeObserverUtil: new ResizeObserverUtil(),
      config: getDefaultConfig(),
      refreshKey: 0,
      date: this.dateStr(),
      deviceUseRateTop8Data: {},
      deviceLoadTop8Data: {},
      deviceStatusData: [],
      samplingTableData: [],
      deviceCircleStatusData: [],
      faultTop5Data: [],
      monthFaultsData: {},
      runningCount: 0,
      alarmCount: 0,
      faultCount: 0,
    };
  },
  created() {
    this.queryData();
  },
  mounted() {
    this.handleResize();

    this.resizeObserverUtil.addResizeListener({
      dom: this.$refs.containerWrapper,
      condition: () => true,
      handler: () => this.handleResize(),
    });
  },
  beforeDestroy() {
    this.resizeObserverUtil.removeResizeListener();
  },
  methods: {
    async queryData() {
      const { success, data, message } = await queryData();

      if (success) {
        this.deviceUseRateTop8Data = data.deviceUseRateTop8Data;
        this.deviceLoadTop8Data = data.deviceLoadTop8Data;
        this.deviceStatusData = data.deviceStatusData;
        this.deviceCircleStatusData = data.deviceCircleStatusData;
        this.faultTop5Data = data.faultTop5Data;
        this.monthFaultsData = data.monthFaultsData;
        this.runningCount = data.runningCount;
        this.alarmCount = data.alarmCount;
        this.faultCount = data.faultCount;
        this.samplingTableData = data.samplingTableData;
      } else {
        this.$errorTip(message);
      }
    },
    updateDate() {
      this.date = this.dateStr();
    },
    dateStr() {
      let now = new Date();
      const year = now.getFullYear();
      const month = String(now.getMonth() + 1).padStart(2, "0"); // 月份是从0开始的，所以需要+1，并用'0'填充至两位数
      const day = String(now.getDate()).padStart(2, "0"); // 用'0'填充至两位数
      const weekDay = ["日", "一", "二", "三", "四", "五", "六"][now.getDay()]; // 获取星期几
      const hours = String(now.getHours()).padStart(2, "0"); // 用'0'填充至两位数
      const minutes = String(now.getMinutes()).padStart(2, "0"); // 用'0'填充至两位数
      const seconds = String(now.getSeconds()).padStart(2, "0"); // 用'0'填充至两位数
      return `${year}年${month}月${day}日 \xa0 星期${weekDay} \xa0 ${hours}:${minutes}:${seconds}`;
    },
    handleResize() {
      console.log("handleResize");
      const nowWidth = this.$refs.containerWrapper.offsetWidth;
      const calcHeightByNowWidth = (nowWidth / $designWidth) * $designHeight;
      const nowHeight = this.$refs.containerWrapper.offsetHeight;
      const calcWidthByNowHeight = (nowHeight / $designHeight) * $designWidth;
      const fullWidth = calcWidthByNowHeight >= nowWidth;
      this.$nextTick(() => {
        if ($scaleMode === "16:9") {
          //等比例缩放
          this.containerWidth = fullWidth ? nowWidth : calcWidthByNowHeight;
          this.containerHeight = fullWidth ? calcHeightByNowWidth : nowHeight;
          this.containerMarginLeft = fullWidth
            ? 0
            : (nowWidth - calcWidthByNowHeight) / 2;
        } else if ($scaleMode === "stretch") {
          //拉伸缩放
          this.containerWidth = nowWidth;
          this.containerHeight = nowHeight;
          this.containerMarginLeft = 0;
        }
        this.containerScaleX = this.containerWidth / $designWidth;
        this.containerScaleY = this.containerHeight / $designHeight;
      });
    },
  },
};
