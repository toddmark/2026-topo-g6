<template>
  <div class="scatterChart-container">
    <div class="chart-wrapper">
      <div class="chart-body">
        <div class="chart-body-inner">
          <div class="chart-item-wrapper">
            <div class="chart-item" v-for="item in form" :key="item.id" :title="'IP：' + item.ip" @click="goPerformanceDetail(item)">
              <img v-if="item.workingState == 'online'" src="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iOCIgY3k9IjgiIHI9IjcuNSIgZmlsbD0idXJsKCNwYWludDBfcmFkaWFsXzExMDg0XzE4OTcwKSIgc3Ryb2tlPSIjNTVBNzRDIi8+CjxnIG9wYWNpdHk9IjAuMTYiIGZpbHRlcj0idXJsKCNmaWx0ZXIwX2ZfMTEwODRfMTg5NzApIj4KPGNpcmNsZSBjeD0iNiIgY3k9IjYiIHI9IjMiIGZpbGw9IndoaXRlIi8+CjwvZz4KPGRlZnM+CjxmaWx0ZXIgaWQ9ImZpbHRlcjBfZl8xMTA4NF8xODk3MCIgeD0iMSIgeT0iMSIgd2lkdGg9IjEwIiBoZWlnaHQ9IjEwIiBmaWx0ZXJVbml0cz0idXNlclNwYWNlT25Vc2UiIGNvbG9yLWludGVycG9sYXRpb24tZmlsdGVycz0ic1JHQiI+CjxmZUZsb29kIGZsb29kLW9wYWNpdHk9IjAiIHJlc3VsdD0iQmFja2dyb3VuZEltYWdlRml4Ii8+CjxmZUJsZW5kIG1vZGU9Im5vcm1hbCIgaW49IlNvdXJjZUdyYXBoaWMiIGluMj0iQmFja2dyb3VuZEltYWdlRml4IiByZXN1bHQ9InNoYXBlIi8+CjxmZUdhdXNzaWFuQmx1ciBzdGREZXZpYXRpb249IjEiIHJlc3VsdD0iZWZmZWN0MV9mb3JlZ3JvdW5kQmx1cl8xMTA4NF8xODk3MCIvPgo8L2ZpbHRlcj4KPHJhZGlhbEdyYWRpZW50IGlkPSJwYWludDBfcmFkaWFsXzExMDg0XzE4OTcwIiBjeD0iMCIgY3k9IjAiIHI9IjEiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiBncmFkaWVudFRyYW5zZm9ybT0idHJhbnNsYXRlKDYuNSA2LjUpIHJvdGF0ZSg4MS4wMjc0KSBzY2FsZSg5LjYxNzY5KSI+CjxzdG9wIHN0b3AtY29sb3I9IiM3MkVFNjUiLz4KPHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjNERCNjQyIi8+CjwvcmFkaWFsR3JhZGllbnQ+CjwvZGVmcz4KPC9zdmc+Cg==" alt="">
              <img v-else-if="item.workingState == 'offline'" src="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iOCIgY3k9IjgiIHI9IjcuNSIgZmlsbD0idXJsKCNwYWludDBfcmFkaWFsXzExMDg0XzE5MDIxKSIgc3Ryb2tlPSIjQzYyNTI1Ii8+CjxnIG9wYWNpdHk9IjAuMTYiIGZpbHRlcj0idXJsKCNmaWx0ZXIwX2ZfMTEwODRfMTkwMjEpIj4KPGNpcmNsZSBjeD0iNiIgY3k9IjYiIHI9IjMiIGZpbGw9IndoaXRlIi8+CjwvZz4KPGRlZnM+CjxmaWx0ZXIgaWQ9ImZpbHRlcjBfZl8xMTA4NF8xOTAyMSIgeD0iMSIgeT0iMSIgd2lkdGg9IjEwIiBoZWlnaHQ9IjEwIiBmaWx0ZXJVbml0cz0idXNlclNwYWNlT25Vc2UiIGNvbG9yLWludGVycG9sYXRpb24tZmlsdGVycz0ic1JHQiI+CjxmZUZsb29kIGZsb29kLW9wYWNpdHk9IjAiIHJlc3VsdD0iQmFja2dyb3VuZEltYWdlRml4Ii8+CjxmZUJsZW5kIG1vZGU9Im5vcm1hbCIgaW49IlNvdXJjZUdyYXBoaWMiIGluMj0iQmFja2dyb3VuZEltYWdlRml4IiByZXN1bHQ9InNoYXBlIi8+CjxmZUdhdXNzaWFuQmx1ciBzdGREZXZpYXRpb249IjEiIHJlc3VsdD0iZWZmZWN0MV9mb3JlZ3JvdW5kQmx1cl8xMTA4NF8xOTAyMSIvPgo8L2ZpbHRlcj4KPHJhZGlhbEdyYWRpZW50IGlkPSJwYWludDBfcmFkaWFsXzExMDg0XzE5MDIxIiBjeD0iMCIgY3k9IjAiIHI9IjEiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiBncmFkaWVudFRyYW5zZm9ybT0idHJhbnNsYXRlKDYuNSA2LjUpIHJvdGF0ZSg4MS4wMjc0KSBzY2FsZSg5LjYxNzY5KSI+CjxzdG9wIHN0b3AtY29sb3I9IiNGRjY3NjciLz4KPHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjRDIzNTM1Ii8+CjwvcmFkaWFsR3JhZGllbnQ+CjwvZGVmcz4KPC9zdmc+Cg==" alt="">
              <img v-else src="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iOCIgY3k9IjgiIHI9IjcuNSIgZmlsbD0idXJsKCNwYWludDBfcmFkaWFsXzExMDg0XzE5NDMyKSIgc3Ryb2tlPSIjOTQ5NDk0Ii8+CjxnIG9wYWNpdHk9IjAuMTYiIGZpbHRlcj0idXJsKCNmaWx0ZXIwX2ZfMTEwODRfMTk0MzIpIj4KPGNpcmNsZSBjeD0iNiIgY3k9IjYiIHI9IjMiIGZpbGw9IndoaXRlIi8+CjwvZz4KPGRlZnM+CjxmaWx0ZXIgaWQ9ImZpbHRlcjBfZl8xMTA4NF8xOTQzMiIgeD0iMSIgeT0iMSIgd2lkdGg9IjEwIiBoZWlnaHQ9IjEwIiBmaWx0ZXJVbml0cz0idXNlclNwYWNlT25Vc2UiIGNvbG9yLWludGVycG9sYXRpb24tZmlsdGVycz0ic1JHQiI+CjxmZUZsb29kIGZsb29kLW9wYWNpdHk9IjAiIHJlc3VsdD0iQmFja2dyb3VuZEltYWdlRml4Ii8+CjxmZUJsZW5kIG1vZGU9Im5vcm1hbCIgaW49IlNvdXJjZUdyYXBoaWMiIGluMj0iQmFja2dyb3VuZEltYWdlRml4IiByZXN1bHQ9InNoYXBlIi8+CjxmZUdhdXNzaWFuQmx1ciBzdGREZXZpYXRpb249IjEiIHJlc3VsdD0iZWZmZWN0MV9mb3JlZ3JvdW5kQmx1cl8xMTA4NF8xOTQzMiIvPgo8L2ZpbHRlcj4KPHJhZGlhbEdyYWRpZW50IGlkPSJwYWludDBfcmFkaWFsXzExMDg0XzE5NDMyIiBjeD0iMCIgY3k9IjAiIHI9IjEiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiBncmFkaWVudFRyYW5zZm9ybT0idHJhbnNsYXRlKDYuNSA2LjUpIHJvdGF0ZSg4MS4wMjc0KSBzY2FsZSg5LjYxNzY5KSI+CjxzdG9wIHN0b3AtY29sb3I9IiNFRkVGRUYiLz4KPHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjOUY5RjlGIi8+CjwvcmFkaWFsR3JhZGllbnQ+CjwvZGVmcz4KPC9zdmc+Cg==" alt="">
            </div>
          </div>
        </div>
      </div>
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
    </div>
    <hite-beeper v-if="isBeeper && this.settingData.frequency != -1" type="timer" :timeout="settingData.frequency" @beep="repaitChart"></hite-beeper>
    <err-notice ref="errNotice"></err-notice>
  </div>
</template>
<script>
   import widgetService from '@/api/home/widget/widgetService.js';
   import errNotice from "@/app/home/components/err-notice/index.vue"

   export default {
    name: 'scatterChart',
    components: {
      errNotice
    },
    props: {
      settingData: {
        type: Object
      }
    },
    data() {
      return {
        form: null,
        isBeeper: false,
      }
    },
    mounted() {
      this.init()
    },
    methods: {
      init() {
        this.$nextTick(() => {
          widgetService.queryWidgetByName('device_status', {includeList: this.settingData.includeList, excludeList: this.settingData.excludeList}).then(res => {
            if(res.status == 200) {
              this.form = res.data
              this.isBeeper = true
            } else {
              this.$refs.errNotice.open(res.message)
            }
          })
        })
      },
      repaitChart() {
        widgetService.queryWidgetByName('device_status', {includeList: this.settingData.includeList, excludeList: this.settingData.excludeList}).then(res => {
          if(res.status == 200) {
            this.form = res.data
          } else {
            this.$refs.errNotice.open(res.message)
          }
        })
      },
      goPerformanceDetail(item) {
        this.$router.push({name: 'performanceDetail', params:{meta: item.metaClass, id: item.id}})
      }
    },
  }
</script>

<style lang="scss" scoped>
  .scatterChart-container {
    width: 100%;
    height: 100%;
    margin: 0 auto;
    background: var(--dashboard-chart-bg);
    .chart-wrapper {
      display: flex;
      flex-direction: column;
      height: 100%;
      .chart-title {
        display: flex;
        justify-content: flex-end;
        padding-right: 25px;
        margin-top: 10px;
        margin-bottom: 16px;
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
            color: var(--basic-font-color);
            > img {
              vertical-align: middle;
            }
          }
        }
      }
      .chart-body {
        width: 100%;
        flex: 1;
        padding: 48px 25px 8px 25px;
        overflow: hidden;
        .chart-body-inner {
          width: 100%;
          height: 100%;
          overflow: auto;
        }
        .chart-item-wrapper {
          width: 100%;
          height: 100%;
          display: flex;
          flex-wrap: wrap;
          align-items: flex-start;
          align-content: flex-start;
        }
        .chart-item {
          width: 16px;
          height: 16px;
          margin: 2px;
          cursor: pointer;
        }
      }
    }
  }
</style>