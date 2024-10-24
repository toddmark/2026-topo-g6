import totalJson from "./image.json"
import * as echarts from "echarts";

export default {
  name: "industrialScreenResourceTypePie",
  components: {},
  props: {
    data: {
      type: Array,
      default: () => {
        return [{
          value: 120,
          color: '#2E78D7',
          label1: '网络设备',
          label2: '120',
          label3: '在线23'
        }]
      }
    }
  },
  data() {
    return {
      imageJson: {
        jsonData: totalJson
      },
      total: 0,
      chart: null,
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
            silent: true,
            radius: ['75%', '100%'],
            avoidLabelOverlap: false,
            startAngle: 230,
            // minAngle:10,
            // padAngle: 2,
            itemStyle: {
              borderColor: '#000',
              borderWidth: 2
            },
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
  computed: {},
  mounted() {

  },
  methods: {
    updateChart() {
      this.total = this.data.reduce((accumulator, currentValue) => {
        return accumulator + currentValue.value;
      }, 0);
      if (!this.chart) {
        this.chart = echarts.init(this.$refs.dataChart, 'hiteTheme')
      }
      this.chartOption.series[0].data = this.data.map(a => {
        return {
          value: a.value,
          itemStyle: {
            color: a.color,
            shadowBlur: 200,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        }
      });
      this.chart.setOption(this.chartOption, true);
    }
  },
  beforeDestroy() {
    if (this.chart) {
      this.chart.dispose();
    }
  },
}
