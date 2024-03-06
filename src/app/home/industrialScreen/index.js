import industrialScreenResourceCount from "@/app/home/industrialScreen/resourceCount/index.vue";
import industrialScreenPerformanceTop5 from "@/app/home/industrialScreen/performanceTop5/index.vue";
import industrialScreenPerformance2Top10 from "@/app/home/industrialScreen/performance2Top10/index.vue";
import IndustrialScreenAlarm7d from "@/app/home/industrialScreen/alarm7d/index.vue";
import IndustrialScreenHealth from "@/app/home/industrialScreen/health/index.vue";
import IndustrialScreenAlarm from "@/app/home/industrialScreen/alarm/index.vue";
import IndustrialScreenTopo from "@/app/home/industrialScreen/topo/index.vue";
import midLeftJson from "./midLeft.json"
import midRightJson from "./midRight.json"
import midTopJson from "./midTop.json"
import topJson from "./top.json"

const $designWidth = 1920;
const $designHeight = 1080;
const $scaleMode = "16:9"; //目前支持参数 "16:9"、"stretch" (变形拉伸) ，未来再考虑支持"4:3"等更多模式

export default {
  name: "industrialScreen",
  components: {
    IndustrialScreenTopo,
    IndustrialScreenAlarm,
    IndustrialScreenHealth,
    IndustrialScreenAlarm7d,
    industrialScreenResourceCount,
    industrialScreenPerformanceTop5,
    industrialScreenPerformance2Top10
  },
  computed: {},
  data() {
    return {
      imageJson:{
        midLeftImage:{jsonData:midLeftJson},
        midRightImage:{jsonData:midRightJson},
        midTopImage:{jsonData:midTopJson},
        topImage:{jsonData:topJson},
      },
      containerWidth: 0,
      containerHeight: 0,
      containerMarginLeft: 0,
      containerScaleX: 1,
      containerScaleY: 1,
      config: {
        title: "海得工业智能网管软件",
        subTitle: "核心环网拓扑图",
        date: this.dateStr(),
        tabChangeSeconds: {
          resourceCount:60,
          networkTop5:60,
          hostTop5:60,
          linkTop10:5,
          alarm7d:60,
          health:60,
          currentAlarmRefresh:60,
          currentAlarmChange:3,
          topo:60,
        },
        topoConfig:{ //顺序见"拓扑图图元位置编号示意图"
          topos:[
            {
              seq:1,
              nodes:[
                {
                  seq:1,
                  ip:"192.168.200.1",
                  top:30,
                  left:345
                },
                {
                  seq:2,
                  ip:"192.168.200.2",
                  top:110,
                  left:165
                },
                {
                  seq:3,
                  ip:"192.168.200.3",
                  top:105,
                  left:540
                },
                {
                  seq:4,
                  ip:"192.168.200.4",
                  top:165,
                  left:345
                },
                {
                  seq:5,
                  ip:"192.168.200.5",
                  top:240,
                  left:225
                },
                {
                  seq:6,
                  ip:"192.168.200.6",
                  top:240,
                  left:460
                },
                {
                  seq:7,
                  ip:"192.168.200.7",
                  top:270,
                  left:110
                },
                {
                  seq:8,
                  ip:"192.168.200.8",
                  top:280,
                  left:560
                }
              ],
              links:[
                {
                  seq:1,
                  fromIp:"",
                  fromIndex:"",
                  toIp:"",
                  toIndex:"",
                },
                {
                  seq:2,
                  fromIp:"",
                  fromIndex:"",
                  toIp:"",
                  toIndex:"",
                },
                {
                  seq:3,
                  fromIp:"",
                  fromIndex:"",
                  toIp:"",
                  toIndex:"",
                },
                {
                  seq:4,
                  fromIp:"",
                  fromIndex:"",
                  toIp:"",
                  toIndex:"",
                },
                {
                  seq:5,
                  fromIp:"",
                  fromIndex:"",
                  toIp:"",
                  toIndex:"",
                },
                {
                  seq:6,
                  fromIp:"",
                  fromIndex:"",
                  toIp:"",
                  toIndex:"",
                },
                {
                  seq:7,
                  fromIp:"",
                  fromIndex:"",
                  toIp:"",
                  toIndex:"",
                },
                {
                  seq:8,
                  fromIp:"",
                  fromIndex:"",
                  toIp:"",
                  toIndex:"",
                },
                {
                  seq:9,
                  fromIp:"",
                  fromIndex:"",
                  toIp:"",
                  toIndex:"",
                },
                {
                  seq:10,
                  fromIp:"",
                  fromIndex:"",
                  toIp:"",
                  toIndex:"",
                },
              ]
            },
            {
              seq:2,
              nodes:[
                {
                  seq:11,
                  ip:"192.168.200.1",
                  top:40,
                  left:345
                },
                {
                  seq:12,
                  ip:"192.168.200.2",
                  top:110,
                  left:165
                },
                {
                  seq:13,
                  ip:"192.168.200.4",
                  top:115,
                  left:350
                },
                {
                  seq:14,
                  ip:"192.168.200.3",
                  top:110,
                  left:535
                },
                {
                  seq:15,
                  ip:"192.168.200.5",
                  top:185,
                  left:345
                },
                {
                  seq:16,
                  ip:"192.168.200.7",
                  top:260,
                  left:110
                },
                {
                  seq:17,
                  ip:"192.168.200.6",
                  top:260,
                  left:560
                },
              ],
              links:[
                {
                  seq:11,
                  fromIp:"",
                  fromIndex:"",
                  toIp:"",
                  toIndex:"",
                },
                {
                  seq:12,
                  fromIp:"",
                  fromIndex:"",
                  toIp:"",
                  toIndex:"",
                },
                {
                  seq:13,
                  fromIp:"",
                  fromIndex:"",
                  toIp:"",
                  toIndex:"",
                },
                {
                  seq:14,
                  fromIp:"",
                  fromIndex:"",
                  toIp:"",
                  toIndex:"",
                },
                {
                  seq:15,
                  fromIp:"",
                  fromIndex:"",
                  toIp:"",
                  toIndex:"",
                },
                {
                  seq:16,
                  fromIp:"",
                  fromIndex:"",
                  toIp:"",
                  toIndex:"",
                },
                {
                  seq:17,
                  fromIp:"",
                  fromIndex:"",
                  toIp:"",
                  toIndex:"",
                },
                {
                  seq:18,
                  fromIp:"",
                  fromIndex:"",
                  toIp:"",
                  toIndex:"",
                },
                {
                  seq:19,
                  fromIp:"",
                  fromIndex:"",
                  toIp:"",
                  toIndex:"",
                }
              ]
            }
          ],
        }
      },
      dateHandler: null
    }
  },
  mounted() {
    this.handleResize();
    window.addEventListener('resize', this.handleResize);
    this.dateHandler = setInterval(() => this.config.date = this.dateStr(), 1000);
  },
  methods: {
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
    handleResize() {
      let nowWidth = this.$refs.container.parentElement.offsetWidth;
      let calcHeightByNowWidth = nowWidth / $designWidth * $designHeight;
      let nowHeight = this.$refs.container.parentElement.offsetHeight;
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
    }
  },
  destroyed() {
    window.removeEventListener('resize', this.handleResize);
    if(this.dateHandler) {
      clearInterval(this.dateHandler);
    }
  },
}
