<template>
  <div class="scatterChart-container">
    <div class="chart-wrapper">
      <div class="chart-title">
        <div class="icon-item">
          <div class="icon-item-icon">
            <img src="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iOCIgY3k9IjgiIHI9IjcuNSIgZmlsbD0idXJsKCNwYWludDBfcmFkaWFsXzExMDg0XzE4OTcwKSIgc3Ryb2tlPSIjNTVBNzRDIi8+CjxnIG9wYWNpdHk9IjAuMTYiIGZpbHRlcj0idXJsKCNmaWx0ZXIwX2ZfMTEwODRfMTg5NzApIj4KPGNpcmNsZSBjeD0iNiIgY3k9IjYiIHI9IjMiIGZpbGw9IndoaXRlIi8+CjwvZz4KPGRlZnM+CjxmaWx0ZXIgaWQ9ImZpbHRlcjBfZl8xMTA4NF8xODk3MCIgeD0iMSIgeT0iMSIgd2lkdGg9IjEwIiBoZWlnaHQ9IjEwIiBmaWx0ZXJVbml0cz0idXNlclNwYWNlT25Vc2UiIGNvbG9yLWludGVycG9sYXRpb24tZmlsdGVycz0ic1JHQiI+CjxmZUZsb29kIGZsb29kLW9wYWNpdHk9IjAiIHJlc3VsdD0iQmFja2dyb3VuZEltYWdlRml4Ii8+CjxmZUJsZW5kIG1vZGU9Im5vcm1hbCIgaW49IlNvdXJjZUdyYXBoaWMiIGluMj0iQmFja2dyb3VuZEltYWdlRml4IiByZXN1bHQ9InNoYXBlIi8+CjxmZUdhdXNzaWFuQmx1ciBzdGREZXZpYXRpb249IjEiIHJlc3VsdD0iZWZmZWN0MV9mb3JlZ3JvdW5kQmx1cl8xMTA4NF8xODk3MCIvPgo8L2ZpbHRlcj4KPHJhZGlhbEdyYWRpZW50IGlkPSJwYWludDBfcmFkaWFsXzExMDg0XzE4OTcwIiBjeD0iMCIgY3k9IjAiIHI9IjEiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiBncmFkaWVudFRyYW5zZm9ybT0idHJhbnNsYXRlKDYuNSA2LjUpIHJvdGF0ZSg4MS4wMjc0KSBzY2FsZSg5LjYxNzY5KSI+CjxzdG9wIHN0b3AtY29sb3I9IiM3MkVFNjUiLz4KPHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjNERCNjQyIi8+CjwvcmFkaWFsR3JhZGllbnQ+CjwvZGVmcz4KPC9zdmc+Cg==" alt="">
          </div>
          <span class="icon-item-text">在线</span>
        </div>
        <div class="icon-item">
          <div class="icon-item-icon">
            <img src="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iOCIgY3k9IjgiIHI9IjcuNSIgZmlsbD0idXJsKCNwYWludDBfcmFkaWFsXzExMDg0XzE5MDIxKSIgc3Ryb2tlPSIjQzYyNTI1Ii8+CjxnIG9wYWNpdHk9IjAuMTYiIGZpbHRlcj0idXJsKCNmaWx0ZXIwX2ZfMTEwODRfMTkwMjEpIj4KPGNpcmNsZSBjeD0iNiIgY3k9IjYiIHI9IjMiIGZpbGw9IndoaXRlIi8+CjwvZz4KPGRlZnM+CjxmaWx0ZXIgaWQ9ImZpbHRlcjBfZl8xMTA4NF8xOTAyMSIgeD0iMSIgeT0iMSIgd2lkdGg9IjEwIiBoZWlnaHQ9IjEwIiBmaWx0ZXJVbml0cz0idXNlclNwYWNlT25Vc2UiIGNvbG9yLWludGVycG9sYXRpb24tZmlsdGVycz0ic1JHQiI+CjxmZUZsb29kIGZsb29kLW9wYWNpdHk9IjAiIHJlc3VsdD0iQmFja2dyb3VuZEltYWdlRml4Ii8+CjxmZUJsZW5kIG1vZGU9Im5vcm1hbCIgaW49IlNvdXJjZUdyYXBoaWMiIGluMj0iQmFja2dyb3VuZEltYWdlRml4IiByZXN1bHQ9InNoYXBlIi8+CjxmZUdhdXNzaWFuQmx1ciBzdGREZXZpYXRpb249IjEiIHJlc3VsdD0iZWZmZWN0MV9mb3JlZ3JvdW5kQmx1cl8xMTA4NF8xOTAyMSIvPgo8L2ZpbHRlcj4KPHJhZGlhbEdyYWRpZW50IGlkPSJwYWludDBfcmFkaWFsXzExMDg0XzE5MDIxIiBjeD0iMCIgY3k9IjAiIHI9IjEiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiBncmFkaWVudFRyYW5zZm9ybT0idHJhbnNsYXRlKDYuNSA2LjUpIHJvdGF0ZSg4MS4wMjc0KSBzY2FsZSg5LjYxNzY5KSI+CjxzdG9wIHN0b3AtY29sb3I9IiNGRjY3NjciLz4KPHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjRDIzNTM1Ii8+CjwvcmFkaWFsR3JhZGllbnQ+CjwvZGVmcz4KPC9zdmc+Cg==" alt="">
          </div>
          <span class="icon-item-text">离线</span>
        </div>
        <div class="icon-item">
          <div class="icon-item-icon">
            <img src="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iOCIgY3k9IjgiIHI9IjcuNSIgZmlsbD0idXJsKCNwYWludDBfcmFkaWFsXzExMDg0XzE5NDMyKSIgc3Ryb2tlPSIjOTQ5NDk0Ii8+CjxnIG9wYWNpdHk9IjAuMTYiIGZpbHRlcj0idXJsKCNmaWx0ZXIwX2ZfMTEwODRfMTk0MzIpIj4KPGNpcmNsZSBjeD0iNiIgY3k9IjYiIHI9IjMiIGZpbGw9IndoaXRlIi8+CjwvZz4KPGRlZnM+CjxmaWx0ZXIgaWQ9ImZpbHRlcjBfZl8xMTA4NF8xOTQzMiIgeD0iMSIgeT0iMSIgd2lkdGg9IjEwIiBoZWlnaHQ9IjEwIiBmaWx0ZXJVbml0cz0idXNlclNwYWNlT25Vc2UiIGNvbG9yLWludGVycG9sYXRpb24tZmlsdGVycz0ic1JHQiI+CjxmZUZsb29kIGZsb29kLW9wYWNpdHk9IjAiIHJlc3VsdD0iQmFja2dyb3VuZEltYWdlRml4Ii8+CjxmZUJsZW5kIG1vZGU9Im5vcm1hbCIgaW49IlNvdXJjZUdyYXBoaWMiIGluMj0iQmFja2dyb3VuZEltYWdlRml4IiByZXN1bHQ9InNoYXBlIi8+CjxmZUdhdXNzaWFuQmx1ciBzdGREZXZpYXRpb249IjEiIHJlc3VsdD0iZWZmZWN0MV9mb3JlZ3JvdW5kQmx1cl8xMTA4NF8xOTQzMiIvPgo8L2ZpbHRlcj4KPHJhZGlhbEdyYWRpZW50IGlkPSJwYWludDBfcmFkaWFsXzExMDg0XzE5NDMyIiBjeD0iMCIgY3k9IjAiIHI9IjEiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiBncmFkaWVudFRyYW5zZm9ybT0idHJhbnNsYXRlKDYuNSA2LjUpIHJvdGF0ZSg4MS4wMjc0KSBzY2FsZSg5LjYxNzY5KSI+CjxzdG9wIHN0b3AtY29sb3I9IiNFRkVGRUYiLz4KPHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjOUY5RjlGIi8+CjwvcmFkaWFsR3JhZGllbnQ+CjwvZGVmcz4KPC9zdmc+Cg==" alt="">
          </div>
          <span class="icon-item-text">未知</span>
        </div>
      </div>
      <div ref="chart" style="width: 100%; flex: 1;"></div>
    </div>
  </div>
</template>
<script>
   import * as echarts from 'echarts';
   import widgetService from '@/api/home/widget/widgetService.js';

   export default {
    name: 'scatterChart',
    props: {
      settingData: {
        type: Object
      }
    },
    data() {
      return {
        myChart: null,
        form: null,
        options: null,
        colNum: 32,
        rowNum: 15,
        zoomRadio: 1,
        timer: null
      }
    },
    mounted() {
      this.init()
      window.addEventListener('resize', this.resize)
    },
    methods: {
      getContinueData(n) {
        const ret = []
        for(let i = 0; i < n; i++) {
          ret.push(i)
        }
        return ret
      },
      init() {
        this.$nextTick(() => {
          widgetService.queryWidgetByName(this.settingData.name, {includeList: this.settingData.includeList, excludeList: this.settingData.excludeList}).then(res => {
            if(res.status == 200) {
              this.form = res.data
              if(Math.ceil(this.form.length / this.colNum) > this.rowNum) {
                this.rowNum = Math.ceil(this.form.length / this.colNum)
              }
              this.initChart()
              setTimeout(() => {
                this.repaitChart()
              }, this.settingData.frequency)
            } else {
              this.$message.error(res.message);
            }
          })
        })
      },
      initChart() {
        const chartWidth = this.$refs.chart.offsetWidth
        this.zoomRadio = (chartWidth - 50) / 640 // 640px 是设计稿32格时，散点图的宽度
        this.colNum = Math.floor(32 * this.zoomRadio)
        this.rowNum = Math.floor(15 * this.zoomRadio)
        this.myChart = echarts.init(this.$refs.chart)
        this.options = {
          toolbox: {
            show: false
          },
          legend: {
            show: false,
          },
          tooltip: {
            trigger: 'item',
            axisPointer: {
              type: 'none'
            },
            formatter: () => {
              return undefined
            }
          },
          grid: {
            top: 4,
            left: 0,
            right: 20,
            bottom: 20,
            containLabel: true
          },
          dataZoom: {
            type: 'inside',
            yAxisIndex: [0],
            xAxisIndex: [0],
          },
          axisPointer: {
            show: true
          },
          xAxis: {
            show: false,
            data: this.getContinueData(this.colNum)
          },
          yAxis: {
            show: false,
            data: this.getContinueData(this.rowNum),
            inverse: true
          },
          series: {
            type: 'scatter',
            symbolSize: 16,
            emphasis: {
              scale: false,
            },
            data: this.form.map((item, index) => {
              let symbolIcon = ''
              if(index % 10 === 2) { // 模拟离线(红色)
                symbolIcon = 'image://data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iOCIgY3k9IjgiIHI9IjcuNSIgZmlsbD0idXJsKCNwYWludDBfcmFkaWFsXzExMDg0XzE5MDIxKSIgc3Ryb2tlPSIjQzYyNTI1Ii8+CjxnIG9wYWNpdHk9IjAuMTYiIGZpbHRlcj0idXJsKCNmaWx0ZXIwX2ZfMTEwODRfMTkwMjEpIj4KPGNpcmNsZSBjeD0iNiIgY3k9IjYiIHI9IjMiIGZpbGw9IndoaXRlIi8+CjwvZz4KPGRlZnM+CjxmaWx0ZXIgaWQ9ImZpbHRlcjBfZl8xMTA4NF8xOTAyMSIgeD0iMSIgeT0iMSIgd2lkdGg9IjEwIiBoZWlnaHQ9IjEwIiBmaWx0ZXJVbml0cz0idXNlclNwYWNlT25Vc2UiIGNvbG9yLWludGVycG9sYXRpb24tZmlsdGVycz0ic1JHQiI+CjxmZUZsb29kIGZsb29kLW9wYWNpdHk9IjAiIHJlc3VsdD0iQmFja2dyb3VuZEltYWdlRml4Ii8+CjxmZUJsZW5kIG1vZGU9Im5vcm1hbCIgaW49IlNvdXJjZUdyYXBoaWMiIGluMj0iQmFja2dyb3VuZEltYWdlRml4IiByZXN1bHQ9InNoYXBlIi8+CjxmZUdhdXNzaWFuQmx1ciBzdGREZXZpYXRpb249IjEiIHJlc3VsdD0iZWZmZWN0MV9mb3JlZ3JvdW5kQmx1cl8xMTA4NF8xOTAyMSIvPgo8L2ZpbHRlcj4KPHJhZGlhbEdyYWRpZW50IGlkPSJwYWludDBfcmFkaWFsXzExMDg0XzE5MDIxIiBjeD0iMCIgY3k9IjAiIHI9IjEiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiBncmFkaWVudFRyYW5zZm9ybT0idHJhbnNsYXRlKDYuNSA2LjUpIHJvdGF0ZSg4MS4wMjc0KSBzY2FsZSg5LjYxNzY5KSI+CjxzdG9wIHN0b3AtY29sb3I9IiNGRjY3NjciLz4KPHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjRDIzNTM1Ii8+CjwvcmFkaWFsR3JhZGllbnQ+CjwvZGVmcz4KPC9zdmc+Cg=='
              } else if(index % 10 === 6) { // 模拟未知(灰色)
                symbolIcon = 'image://data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iOCIgY3k9IjgiIHI9IjcuNSIgZmlsbD0idXJsKCNwYWludDBfcmFkaWFsXzExMDg0XzE5NDMyKSIgc3Ryb2tlPSIjOTQ5NDk0Ii8+CjxnIG9wYWNpdHk9IjAuMTYiIGZpbHRlcj0idXJsKCNmaWx0ZXIwX2ZfMTEwODRfMTk0MzIpIj4KPGNpcmNsZSBjeD0iNiIgY3k9IjYiIHI9IjMiIGZpbGw9IndoaXRlIi8+CjwvZz4KPGRlZnM+CjxmaWx0ZXIgaWQ9ImZpbHRlcjBfZl8xMTA4NF8xOTQzMiIgeD0iMSIgeT0iMSIgd2lkdGg9IjEwIiBoZWlnaHQ9IjEwIiBmaWx0ZXJVbml0cz0idXNlclNwYWNlT25Vc2UiIGNvbG9yLWludGVycG9sYXRpb24tZmlsdGVycz0ic1JHQiI+CjxmZUZsb29kIGZsb29kLW9wYWNpdHk9IjAiIHJlc3VsdD0iQmFja2dyb3VuZEltYWdlRml4Ii8+CjxmZUJsZW5kIG1vZGU9Im5vcm1hbCIgaW49IlNvdXJjZUdyYXBoaWMiIGluMj0iQmFja2dyb3VuZEltYWdlRml4IiByZXN1bHQ9InNoYXBlIi8+CjxmZUdhdXNzaWFuQmx1ciBzdGREZXZpYXRpb249IjEiIHJlc3VsdD0iZWZmZWN0MV9mb3JlZ3JvdW5kQmx1cl8xMTA4NF8xOTQzMiIvPgo8L2ZpbHRlcj4KPHJhZGlhbEdyYWRpZW50IGlkPSJwYWludDBfcmFkaWFsXzExMDg0XzE5NDMyIiBjeD0iMCIgY3k9IjAiIHI9IjEiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiBncmFkaWVudFRyYW5zZm9ybT0idHJhbnNsYXRlKDYuNSA2LjUpIHJvdGF0ZSg4MS4wMjc0KSBzY2FsZSg5LjYxNzY5KSI+CjxzdG9wIHN0b3AtY29sb3I9IiNFRkVGRUYiLz4KPHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjOUY5RjlGIi8+CjwvcmFkaWFsR3JhZGllbnQ+CjwvZGVmcz4KPC9zdmc+Cg=='
              } else { // 模拟在线(绿色)
                symbolIcon = 'image://data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iOCIgY3k9IjgiIHI9IjcuNSIgZmlsbD0idXJsKCNwYWludDBfcmFkaWFsXzExMDg0XzE4OTcwKSIgc3Ryb2tlPSIjNTVBNzRDIi8+CjxnIG9wYWNpdHk9IjAuMTYiIGZpbHRlcj0idXJsKCNmaWx0ZXIwX2ZfMTEwODRfMTg5NzApIj4KPGNpcmNsZSBjeD0iNiIgY3k9IjYiIHI9IjMiIGZpbGw9IndoaXRlIi8+CjwvZz4KPGRlZnM+CjxmaWx0ZXIgaWQ9ImZpbHRlcjBfZl8xMTA4NF8xODk3MCIgeD0iMSIgeT0iMSIgd2lkdGg9IjEwIiBoZWlnaHQ9IjEwIiBmaWx0ZXJVbml0cz0idXNlclNwYWNlT25Vc2UiIGNvbG9yLWludGVycG9sYXRpb24tZmlsdGVycz0ic1JHQiI+CjxmZUZsb29kIGZsb29kLW9wYWNpdHk9IjAiIHJlc3VsdD0iQmFja2dyb3VuZEltYWdlRml4Ii8+CjxmZUJsZW5kIG1vZGU9Im5vcm1hbCIgaW49IlNvdXJjZUdyYXBoaWMiIGluMj0iQmFja2dyb3VuZEltYWdlRml4IiByZXN1bHQ9InNoYXBlIi8+CjxmZUdhdXNzaWFuQmx1ciBzdGREZXZpYXRpb249IjEiIHJlc3VsdD0iZWZmZWN0MV9mb3JlZ3JvdW5kQmx1cl8xMTA4NF8xODk3MCIvPgo8L2ZpbHRlcj4KPHJhZGlhbEdyYWRpZW50IGlkPSJwYWludDBfcmFkaWFsXzExMDg0XzE4OTcwIiBjeD0iMCIgY3k9IjAiIHI9IjEiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiBncmFkaWVudFRyYW5zZm9ybT0idHJhbnNsYXRlKDYuNSA2LjUpIHJvdGF0ZSg4MS4wMjc0KSBzY2FsZSg5LjYxNzY5KSI+CjxzdG9wIHN0b3AtY29sb3I9IiM3MkVFNjUiLz4KPHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjNERCNjQyIi8+CjwvcmFkaWFsR3JhZGllbnQ+CjwvZGVmcz4KPC9zdmc+Cg=='
              }
              return {
                value: [index % this.colNum, Math.floor(index / this.colNum)],
                symbol: symbolIcon,
                tooltip: {
                  formatter: function() {
                    return 'IP：' + item.ip
                  }
                }
              }
            })
          }
        }
        this.myChart.setOption(this.options, true)
      },
      repaitChart() {
        widgetService.queryWidgetByName(this.settingData.name, {includeList: this.settingData.includeList, excludeList: this.settingData.excludeList}).then(res => {
          if(res.status == 200) {
            this.form = res.data
            this.refreshChart()
          } else {
            this.$message.error(res.message);
          }
        })
      },
      refreshChart() {
        const chartWidth = this.$refs.chart.offsetWidth
        this.zoomRadio = (chartWidth - 50) / 640 // 640px 是设计稿32格时，散点图的宽度
        this.colNum = Math.floor(32 * this.zoomRadio)
        this.rowNum = Math.floor(15 * this.zoomRadio)
        if(Math.ceil(this.form.length / this.colNum) > this.rowNum) {
          this.rowNum = Math.ceil(this.form.length / this.colNum)
        }
        this.options.xAxis.data = this.getContinueData(this.colNum)
        this.options.yAxis.data = this.getContinueData(this.rowNum)
        this.options.series.data = this.form.map((item, index) => {
          let symbolIcon = ''
          if(index % 10 === 2) { // 模拟离线(红色)
            symbolIcon = 'image://data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iOCIgY3k9IjgiIHI9IjcuNSIgZmlsbD0idXJsKCNwYWludDBfcmFkaWFsXzExMDg0XzE5MDIxKSIgc3Ryb2tlPSIjQzYyNTI1Ii8+CjxnIG9wYWNpdHk9IjAuMTYiIGZpbHRlcj0idXJsKCNmaWx0ZXIwX2ZfMTEwODRfMTkwMjEpIj4KPGNpcmNsZSBjeD0iNiIgY3k9IjYiIHI9IjMiIGZpbGw9IndoaXRlIi8+CjwvZz4KPGRlZnM+CjxmaWx0ZXIgaWQ9ImZpbHRlcjBfZl8xMTA4NF8xOTAyMSIgeD0iMSIgeT0iMSIgd2lkdGg9IjEwIiBoZWlnaHQ9IjEwIiBmaWx0ZXJVbml0cz0idXNlclNwYWNlT25Vc2UiIGNvbG9yLWludGVycG9sYXRpb24tZmlsdGVycz0ic1JHQiI+CjxmZUZsb29kIGZsb29kLW9wYWNpdHk9IjAiIHJlc3VsdD0iQmFja2dyb3VuZEltYWdlRml4Ii8+CjxmZUJsZW5kIG1vZGU9Im5vcm1hbCIgaW49IlNvdXJjZUdyYXBoaWMiIGluMj0iQmFja2dyb3VuZEltYWdlRml4IiByZXN1bHQ9InNoYXBlIi8+CjxmZUdhdXNzaWFuQmx1ciBzdGREZXZpYXRpb249IjEiIHJlc3VsdD0iZWZmZWN0MV9mb3JlZ3JvdW5kQmx1cl8xMTA4NF8xOTAyMSIvPgo8L2ZpbHRlcj4KPHJhZGlhbEdyYWRpZW50IGlkPSJwYWludDBfcmFkaWFsXzExMDg0XzE5MDIxIiBjeD0iMCIgY3k9IjAiIHI9IjEiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiBncmFkaWVudFRyYW5zZm9ybT0idHJhbnNsYXRlKDYuNSA2LjUpIHJvdGF0ZSg4MS4wMjc0KSBzY2FsZSg5LjYxNzY5KSI+CjxzdG9wIHN0b3AtY29sb3I9IiNGRjY3NjciLz4KPHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjRDIzNTM1Ii8+CjwvcmFkaWFsR3JhZGllbnQ+CjwvZGVmcz4KPC9zdmc+Cg=='
          } else if(index % 10 === 6) { // 模拟未知(灰色)
            symbolIcon = 'image://data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iOCIgY3k9IjgiIHI9IjcuNSIgZmlsbD0idXJsKCNwYWludDBfcmFkaWFsXzExMDg0XzE5NDMyKSIgc3Ryb2tlPSIjOTQ5NDk0Ii8+CjxnIG9wYWNpdHk9IjAuMTYiIGZpbHRlcj0idXJsKCNmaWx0ZXIwX2ZfMTEwODRfMTk0MzIpIj4KPGNpcmNsZSBjeD0iNiIgY3k9IjYiIHI9IjMiIGZpbGw9IndoaXRlIi8+CjwvZz4KPGRlZnM+CjxmaWx0ZXIgaWQ9ImZpbHRlcjBfZl8xMTA4NF8xOTQzMiIgeD0iMSIgeT0iMSIgd2lkdGg9IjEwIiBoZWlnaHQ9IjEwIiBmaWx0ZXJVbml0cz0idXNlclNwYWNlT25Vc2UiIGNvbG9yLWludGVycG9sYXRpb24tZmlsdGVycz0ic1JHQiI+CjxmZUZsb29kIGZsb29kLW9wYWNpdHk9IjAiIHJlc3VsdD0iQmFja2dyb3VuZEltYWdlRml4Ii8+CjxmZUJsZW5kIG1vZGU9Im5vcm1hbCIgaW49IlNvdXJjZUdyYXBoaWMiIGluMj0iQmFja2dyb3VuZEltYWdlRml4IiByZXN1bHQ9InNoYXBlIi8+CjxmZUdhdXNzaWFuQmx1ciBzdGREZXZpYXRpb249IjEiIHJlc3VsdD0iZWZmZWN0MV9mb3JlZ3JvdW5kQmx1cl8xMTA4NF8xOTQzMiIvPgo8L2ZpbHRlcj4KPHJhZGlhbEdyYWRpZW50IGlkPSJwYWludDBfcmFkaWFsXzExMDg0XzE5NDMyIiBjeD0iMCIgY3k9IjAiIHI9IjEiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiBncmFkaWVudFRyYW5zZm9ybT0idHJhbnNsYXRlKDYuNSA2LjUpIHJvdGF0ZSg4MS4wMjc0KSBzY2FsZSg5LjYxNzY5KSI+CjxzdG9wIHN0b3AtY29sb3I9IiNFRkVGRUYiLz4KPHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjOUY5RjlGIi8+CjwvcmFkaWFsR3JhZGllbnQ+CjwvZGVmcz4KPC9zdmc+Cg=='
          } else { // 模拟在线(绿色)
            symbolIcon = 'image://data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iOCIgY3k9IjgiIHI9IjcuNSIgZmlsbD0idXJsKCNwYWludDBfcmFkaWFsXzExMDg0XzE4OTcwKSIgc3Ryb2tlPSIjNTVBNzRDIi8+CjxnIG9wYWNpdHk9IjAuMTYiIGZpbHRlcj0idXJsKCNmaWx0ZXIwX2ZfMTEwODRfMTg5NzApIj4KPGNpcmNsZSBjeD0iNiIgY3k9IjYiIHI9IjMiIGZpbGw9IndoaXRlIi8+CjwvZz4KPGRlZnM+CjxmaWx0ZXIgaWQ9ImZpbHRlcjBfZl8xMTA4NF8xODk3MCIgeD0iMSIgeT0iMSIgd2lkdGg9IjEwIiBoZWlnaHQ9IjEwIiBmaWx0ZXJVbml0cz0idXNlclNwYWNlT25Vc2UiIGNvbG9yLWludGVycG9sYXRpb24tZmlsdGVycz0ic1JHQiI+CjxmZUZsb29kIGZsb29kLW9wYWNpdHk9IjAiIHJlc3VsdD0iQmFja2dyb3VuZEltYWdlRml4Ii8+CjxmZUJsZW5kIG1vZGU9Im5vcm1hbCIgaW49IlNvdXJjZUdyYXBoaWMiIGluMj0iQmFja2dyb3VuZEltYWdlRml4IiByZXN1bHQ9InNoYXBlIi8+CjxmZUdhdXNzaWFuQmx1ciBzdGREZXZpYXRpb249IjEiIHJlc3VsdD0iZWZmZWN0MV9mb3JlZ3JvdW5kQmx1cl8xMTA4NF8xODk3MCIvPgo8L2ZpbHRlcj4KPHJhZGlhbEdyYWRpZW50IGlkPSJwYWludDBfcmFkaWFsXzExMDg0XzE4OTcwIiBjeD0iMCIgY3k9IjAiIHI9IjEiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiBncmFkaWVudFRyYW5zZm9ybT0idHJhbnNsYXRlKDYuNSA2LjUpIHJvdGF0ZSg4MS4wMjc0KSBzY2FsZSg5LjYxNzY5KSI+CjxzdG9wIHN0b3AtY29sb3I9IiM3MkVFNjUiLz4KPHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjNERCNjQyIi8+CjwvcmFkaWFsR3JhZGllbnQ+CjwvZGVmcz4KPC9zdmc+Cg=='
          }
          return {
            value: [index % this.colNum, Math.floor(index / this.colNum)],
            symbol: symbolIcon,
            tooltip: {
              formatter: function() {
                return 'IP：' + item.ip
              }
            }
          }
        })
        this.myChart.setOption(this.options, true)
      },
      resize() {
        if (this.timer) clearTimeout(this.timer)
        // 如果已经执行过，不再执行
        const callNow = !this.timer;
        this.timer = setTimeout(() => {
          this.timer = null
          this.$nextTick(() => {
            this.myChart && this.refreshChart()
          })
        }, 200)
        if (callNow) {
          this.$nextTick(() => {
            this.myChart && this.refreshChart()
          })
        }
      }
    },
    beforeDestroy() {
      window.removeEventListener('resize', this.resize)
    }
  }
</script>

<style lang="scss" scoped>
  .scatterChart-container {
    width: 100%;
    height: 100%;
    margin: 0 auto;
    background: #fff;
    .chart-wrapper {
      display: flex;
      flex-direction: column;
      height: 100%;
      .chart-title {
        display: flex;
        justify-content: flex-end;
        padding-right: 25px;
        margin-top: 16px;
        .icon-item {
          height: 22px;
          margin-left: 16px;
          .icon-item-icon {
            display: inline-block;
            height: 22px;
            line-height: 22px;
            vertical-align: middle;
          }
          .icon-item-text {
            display: inline-block;
            font-size: 14px;
            height: 22px;
            line-height: 22px;
            color: #000000;
            > img {
              vertical-align: middle;
            }
          }
        }
      }
    }
  }
</style>