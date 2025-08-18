import industrialScreenResourceCount from "@/app/home/industrialScreen/resourceCount/index.vue";
import industrialScreenPerformanceTop5 from "@/app/home/industrialScreen/performanceTop5/index.vue";
import industrialScreenPerformance2Top10 from "@/app/home/industrialScreen/performance2Top10/index.vue";
import IndustrialScreenAlarm7d from "@/app/home/industrialScreen/alarm7d/index.vue";
import IndustrialScreenHealth from "@/app/home/industrialScreen/health/index.vue";
import IndustrialScreenAlarm from "@/app/home/industrialScreen/alarm/index.vue";
import IndustrialScreenTopo from "@/app/home/industrialScreen/topo/index.vue";
import IndustrialScreenTopoRef from "@/app/home/industrialScreen/topoRef/index.vue";
import IndustrialScreenTopoGt from "@/app/home/industrialScreen/topoGt/index.vue";
import IndustrialScreenTopoFengJiaTa from "@/app/home/industrialScreen/topoFengJiaTa/index.vue";
import industrialScreenService from '@/api/home/industrialScreenService.js';
import OverviewEarth from "./overviewEarth/index.vue";
import Configdialog from "./configdialog/index.vue"

import widgetService from "@/api/home/widget/widgetService";
import settingService from "@/api/monitor/settingService.js";
import headerBgJSON from "/static/images/custom/zjm/header-bg.json";
import { debounce } from "lodash";

// import './mock.js';
// import fengJiaTaMock from "./topoFengJiaTa/mock.json";
// import midLeftJson from "./midLeft.json"
// import midRightJson from "./midRight.json"
// import midTopJson from "./midTop.json"
// import topJson from "./top.json"

const $designWidth = 1920;
const $designHeight = 1080;
const $scaleMode = "16:9"; //目前支持参数 "16:9"、"stretch" (变形拉伸) ，未来再考虑支持"4:3"等更多模式

export default {
  name: "industrialScreen",
  components: {
    IndustrialScreenTopo,
    IndustrialScreenTopoRef,
    IndustrialScreenAlarm,
    IndustrialScreenHealth,
    IndustrialScreenAlarm7d,
    industrialScreenResourceCount,
    industrialScreenPerformanceTop5,
    industrialScreenPerformance2Top10,
    IndustrialScreenTopoGt,
    IndustrialScreenTopoFengJiaTa,
    OverviewEarth,
    Configdialog,
  },
  computed: {},
  data() {
    return {
      // imageJson: {
      //   midLeftImage: { jsonData: midLeftJson },
      //   midRightImage: { jsonData: midRightJson },
      //   midTopImage: { jsonData: midTopJson },
      //   topImage: { jsonData: topJson },
      // },
      containerWidth: 0,
      containerHeight: 0,
      containerMarginLeft: 0,
      containerScaleX: 1,
      containerScaleY: 1,
      date: this.dateStr(),
      config: null,
      refreshKey: 0,
      resizeObserver: null,
      centerData: null,
      title: "海得工业智能网管软件",
      headerBgLottieOptions: {
        jsonData: headerBgJSON,
      },
    }
  },
  mounted() {
    industrialScreenService.getSettings().then(res => {
      if (res.status === 200) {
        this.config = res.data;
        // this.config = fengJiaTaMock;

        this.$nextTick(() => {
          this.handleResize();
          // window.addEventListener('resize', this.handleResize);
          this.resizeObserver = new ResizeObserver(items => {
            items.forEach(() => {
              this.handleResize()
            })
          })
          this.resizeObserver.observe(this.$refs.containerWrapper);
        })
      }
    })
    const params = {
      config: {
        hasSetting: true,
        name: "network_hardware",
        id: 19,
        label: "24小时运行概览",
        showLabel: "0",
        frequency: 300,
      },
    };
    widgetService
      .queryWidgetByName("operational_overview", params)
      .then((res) => {
        if (res.status === 200) {
          this.centerData = res.data;
        }
      });
      this.getTitle();
  },
  beforeDestroy() {
    // window.removeEventListener('resize', this.handleResize);
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }
  },
  methods: {
    forceRefreshPage() {
      this.refreshKey++;
    },
    updateDate() {
      this.date = this.dateStr()
    },
    dateStr() {
      let now = new Date();
      const year = now.getFullYear();
      const month = String(now.getMonth() + 1).padStart(2, '0'); // 月份是从0开始的，所以需要+1，并用'0'填充至两位数
      const day = String(now.getDate()).padStart(2, '0'); // 用'0'填充至两位数
      const weekDay = ['日', '一', '二', '三', '四', '五', '六'][now.getDay()]; // 获取星期几
      const hours = String(now.getHours()).padStart(2, '0'); // 用'0'填充至两位数
      const minutes = String(now.getMinutes()).padStart(2, '0'); // 用'0'填充至两位数
      const seconds = String(now.getSeconds()).padStart(2, '0'); // 用'0'填充至两位数
      return `${year}年${month}月${day}日 \xa0 星期${weekDay} \xa0 ${hours}:${minutes}:${seconds}`;
    },
    handleResize: debounce(function () {
      let nowWidth = this.$refs.containerWrapper.offsetWidth;
      let calcHeightByNowWidth = nowWidth / $designWidth * $designHeight;
      let nowHeight = this.$refs.containerWrapper.offsetHeight;
      let calcWidthByNowHeight = nowHeight / $designHeight * $designWidth;
      let fullWidth = calcWidthByNowHeight >= nowWidth;
      this.$nextTick(() => {
        if ($scaleMode === "16:9") {
          //等比例缩放
          this.containerWidth = fullWidth ? nowWidth : calcWidthByNowHeight;
          this.containerHeight = fullWidth ? calcHeightByNowWidth : nowHeight;
          this.containerMarginLeft = fullWidth ? 0 : (nowWidth - calcWidthByNowHeight) / 2;
        } else if ($scaleMode === "stretch") {
          //拉伸缩放
          this.containerWidth = nowWidth;
          this.containerHeight = nowHeight;
          this.containerMarginLeft = 0;
        }
        this.containerScaleX = this.containerWidth / $designWidth;
        this.containerScaleY = this.containerHeight / $designHeight;
      });
    }, 200),
    openSet() {
      this.$refs.config.visible = true;
      this.$emit('stopPlay',{configShow: true});
    },
    getTitle() {
      settingService.get("industrial_widescreen_title").then((res) => {
        if (res.status === 200) {
          try {
            const form = JSON.parse(res.data);
            this.title = form.title;
          } catch (error) {

          }
        }
      });
    },
  },
}
