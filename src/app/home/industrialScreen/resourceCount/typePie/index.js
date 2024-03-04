import industrialScreenService from '@/api/home/industrialScreenService.js';
import totalJson from "./image.json"
import * as echarts from "echarts";

export default {
  name: "industrialScreenResourceTypePie",
  components: {},
  props: {
    dataRefreshSeconds: {
      type: Number,
      default: 15
    },
    resourceClass: {
      type: Array
    }
  },
  data() {
    return {
      imageJson:{
        jsonData:totalJson
      },
      countData: [],
      refreshHandler: null,
      chart: null,
      chartColors1: ['#1B3560', '#215542', '#294F5B', '#62502D'],
      chartColors2: ['#2E78D7', '#44DA81', '#57C1C8', '#EFB841'],
      chartOption: {
        tooltip: {
          show: false
        },
        legend: {
          show: false
        },
        series: [
          {
            name: 'ResourceCount',
            type: 'pie',
            radius: ['75%', '100%'],
            avoidLabelOverlap: false,
            startAngle: 230,
            padAngle: 2,
            label: {
              show: false
            },
            emphasis: {
              disabled: true
            },
            data: []
          }
        ]
      }
    }
  },
  computed: {
    total(){
      return this.countData.reduce((accumulator, currentValue) => {
        return accumulator + currentValue.count;
      }, 0);
    }
  },
  mounted() {
    this.loadData();
    this.refreshHandler = setInterval(() => this.loadData(), this.dataRefreshSeconds * 1000);
  },
  methods: {
    loadData() {
      industrialScreenService.queryResourceCount({
        resource: this.resourceClass,
        properties: "resource,workingState"
      }).then(res => {
        if (res.status === 200) {
          this.countData = res.data.sort((a, b) => this.resourceClass.indexOf(a.name) - this.resourceClass.indexOf(b.name));
          this.countData.forEach((a, index) => {
            a.workingPercent = a.count > 0 ? Math.floor(a.workingState / a.count) : 0;
            a.color1 = this.chartColors1[index];
            a.color2 = this.chartColors2[index];
          });
          this.updateChart();
        }
      });
    },
    updateChart() {
      if (!this.chart) {
        this.chart = echarts.init(this.$refs.dataChart, 'hiteTheme')
      }
      this.chartOption.series[0].data = this.countData.map(a => {
        return {
          name: a.name,
          value: a.count,
          itemStyle: {
            color: a.color2,
            shadowBlur: 200,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        }
      });
      this.chart.setOption(this.chartOption, true);
    }
  },
  destroyed() {
    if (this.refreshHandler) {
      clearInterval(this.refreshHandler);
    }
  },
}
