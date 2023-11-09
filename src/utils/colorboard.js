import * as echarts from 'echarts';

const colors = [
  '#4BC53F',
  '#2F8FFF',
  '#3DB8BF',
  '#9269B8',
  '#2D66A7',
  '#F2A25F',
  '#7466FB',
  '#74CCEF', 
  '#667698', 
  '#80AAFF', 
  '#A1A8E8', 
  '#607FA7', 
  '#FBA44F', 
  '#D46965', 
  '#8BB9B6', 
  '#72A461', 
  '#F5E33F', 
  '#AB83A4', 
  '#82CDA2', 
  '#617BD6'
]

export function registerTheme() {
  echarts.registerTheme('hiteTheme', {
    color: colors,
    "line": {
      animation: false,
      "symbolSize": 0,
      "smooth": false,
      emphasis: {
        focus: 'series'
      },
    },
    "bar": {
      barMaxWidth: 100,
      label: {
        align: 'center',
        position: 'top'
      }
    },
    "pie": {
      emphasis: {
        itemStyle: {
          shadowBlur: 10,
          shadowOffsetX: 0,
          shadowColor: 'rgba(0, 0, 0, 0.5)'
        }
      },
      label: {
        position: 'inside'
      }
    },
    "categoryAxis": {
      "axisLine": {
        "show": true,
        "lineStyle": {
          "color": "#777777"
        }
      },
      "axisLabel": {
        "show": true,
        "hideOverlap": true,
      },
      "splitLine": {
        "show": false,
        "lineStyle": {
          "color": [
            "#DEDEDE"
          ]
        }
      },
    },
    "valueAxis": {
      "axisLabel": {
        "show": true,
      },
      "splitLine": {
        "show": true,
        lineStyle: {
          type: 'dashed',
          color: ['#DEDEDE'],
        }
      },
      "axisTick": {
        "show": true,
        "lineStyle": {
          "color": "#777777"
        }
      },
    },
    "timeAxis": {
      "axisLine": {
        "show": true,
        "lineStyle": {
          "color": "#777777"
        }
      },
      "axisTick": {
        "show": true,
        "lineStyle": {
          "color": "#777777"
        }
      },
      "axisLabel": {
        "show": true,
        "hideOverlap": true,
      },
      "splitLine": {
        "show": false,
        "lineStyle": {
          "color": [
            "#DEDEDE"
          ]
        }
      },
    },
    "title": {
      padding: [2, 15],
      left: 8,
      top: 2
    },
    "legend": {
      type: 'scroll',
      padding: [2, 50],
      top: 9,
      "textStyle": {
        color: []
      }
    },
    "tooltip": {
      trigger: 'item',
      axisPointer: {
        show: false,
        snap: true
      },
    },
    "grid": {
      top: 55,
      left: 20,
      right: 20,
      bottom: 60,
      containLabel: true
    },
  });
}

export default colors