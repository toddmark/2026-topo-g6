<template>
  <div class="progressChart-container">
    <div class="progress-wrapper">
      <div class="progress-item">
        <div class="progress-item-header clearfix">
          <div class="header-left">
            <span class="header-label">
              已用物理内存：
            </span>
            <hite-tooltip effect="dark" :content="Number.isNaN(Number(form.used.value))? 0: this.__tFormatUnit(form.used.value, form.used.unit)" placement="top-start">
              <span class="header-value">
                {{ Number.isNaN(Number(form.used.value))? 0: this.__tFormatUnit(form.used.value, form.used.unit) }}
              </span>
            </hite-tooltip>
          </div>
          <div class="header-right">
            <span class="header-label">
              物理内存总数：
            </span>
            <hite-tooltip effect="dark" :content="Number.isNaN(Number(form.total.value))? 0: this.__tFormatUnit(form.total.value, form.total.unit)" placement="top-start">
              <span class="header-value">
                {{ Number.isNaN(Number(form.total.value))? 0: this.__tFormatUnit(form.total.value, form.total.unit) }}
              </span>
            </hite-tooltip>
          </div>
        </div>
        <div class="progress-item-body">
          <div class="progress-outer">
            <div class="progress-inner" :style="{width: (Number.isNaN(parseInt(form.used.value * 10000 / form.total.value))? 0: form.used.value * 100 / form.total.value) + '%'}"></div>
            <p class="percent">
              <span class="percent-value">{{ Number.isNaN(parseInt(form.used.value * 10000 / form.total.value))? 0: parseInt(form.used.value * 10000 / form.total.value) / 100 }}</span><span class="percent-symbol">%</span>
            </p>
          </div>
        </div>
      </div>
      <div class="progress-item">
        <div class="progress-item-header clearfix">
          <div class="header-left">
            <span class="header-label">
              {{ form.resourceClass == 'windows'? '已用虚拟内存：': '已用SWAP：' }}
            </span>
            <hite-tooltip effect="dark" :content="Number.isNaN(Number(form.swapUsed.value))? 0: this.__tFormatUnit(form.swapUsed.value, form.swapUsed.unit)" placement="top-start">
              <span class="header-value">
                {{ Number.isNaN(Number(form.swapUsed.value))? 0: this.__tFormatUnit(form.swapUsed.value, form.swapUsed.unit) }}
              </span>
            </hite-tooltip>
          </div>
          <div class="header-right">
            <span class="header-label">
              {{ form.resourceClass == 'windows'? '虚拟内存总数：': 'SWAP总数：' }}
            </span>
            <hite-tooltip effect="dark" :content="Number.isNaN(Number(form.swapTotal.value))? 0: this.__tFormatUnit(form.swapTotal.value, form.swapTotal.unit)" placement="top-start">
              <span class="header-value">
                {{ Number.isNaN(Number(form.swapTotal.value))? 0: this.__tFormatUnit(form.swapTotal.value, form.swapTotal.unit) }}
              </span>
            </hite-tooltip>
          </div>
        </div>
        <div class="progress-item-body">
          <div class="progress-outer">
            <div class="progress-inner" :style="{width: Number.isNaN(form.swapUsed.value * 10000 / form.swapTotal.value)? 0: form.swapUsed.value * 100 / form.swapTotal.value + '%'}"></div>
            <p class="percent">
              <span class="percent-value">{{ Number.isNaN(form.swapUsed.value * 10000 / form.swapTotal.value)? 0: parseInt(form.swapUsed.value * 10000 / form.swapTotal.value) / 100 }}</span><span class="percent-symbol">%</span>
            </p>
          </div>
        </div>
      </div>
    </div>
    <hite-beeper v-if="isBeeper && this.settingData.frequency != -1" type="timer" :timeout="this.settingData.frequency" @beep="repaitChart"></hite-beeper>
    <err-notice ref="errNotice"></err-notice>
  </div>
</template>
<script>
   import widgetService from '@/api/home/widget/widgetService.js';
   import errNotice from "@/app/home/components/err-notice/index.vue"

   export default {
    name: 'progressChart',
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
        form: {
          total: {
            unit: "",
            value: 0
          },
          used: {
            unit: "",
            value: 0
          },
          swapTotal: {
            unit: "",
            value: 0
          },
          swapUsed: {
            unit: "",
            value: 0
          }
        },
        isBeeper: false,
      }
    },
    mounted() {
      this.init()
    },
    methods: {
      init() {
        this.$nextTick(() => {
          widgetService.queryWidgetByName.call(this, 'host_resource_last_sampling', {
            resourceId: this.settingData.resourceId,
            hardwareType: 'memory',
            config: this.settingData,
          }).then(res => {
            if(res.status == 200) {
              this.form = res.data && res.data.length > 0? res.data[0]: {
                total: {
                  unit: "",
                  value: 0
                },
                used: {
                  unit: "",
                  value: 0
                },
                swapTotal: {
                  unit: "",
                  value: 0
                },
                swapUsed: {
                  unit: "",
                  value: 0
                }
              }
              this.isBeeper = true
            } else {
              this.$refs.errNotice.open(res.message)
            }
          })
        })
      },
      repaitChart() {
        widgetService.queryWidgetByName.call(this, 'host_resource_last_sampling', {
          resourceId: this.settingData.resourceId,
          hardwareType: 'memory',
          config: this.settingData,
        }).then(res => {
          if(res.status == 200) {
            this.form = res.data && res.data.length > 0? res.data[0]: {
              total: {
                unit: "",
                value: 0
              },
              used: {
                unit: "",
                value: 0
              },
              swapTotal: {
                unit: "",
                value: 0
              },
              swapUsed: {
                unit: "",
                value: 0
              }
            }
          } else {
            this.$refs.errNotice.open(res.message)
          }
        })
      },
    },
  }
</script>

<style lang="scss" scoped>
  .progressChart-container {
    width: 100%;
    min-width: 360px;
    height: 100%;
    margin: 0 auto;
    background: var(--dashboard-chart-bg);
    .progress-wrapper {
      width: 100%;
      height: 100%;
      padding: 28px 24px 28px 24px;
      .progress-item {
        .progress-item-header {
          position: relative;
          height: 24px;
          line-height: 24px;
          padding-left: 12px;
          margin-bottom: 9px;
          &::before {
            position: absolute;
            content: '';
            width: 8px;
            height: 8px;
            left: 0;
            top: 50%;
            transform: translateY(-50%);
            background: #52BC47;
            border-radius: 50%;
          }
          .header-left {
            float: left;
            width: 50%;
            height: 100%;
            padding-right: 4px;
            display: flex;
            align-items: center;
          }
          .header-right {
            float: right;
            width: 50%;
            height: 100%;
            padding-left: 4px;
            line-height: 24px;
            display: flex;
            align-items: center;
          }
          .header-label {
            display: inline-block;
            height: 100%;
            font-size: 14px;
            font-weight: 400;
            color:var(--pagination-color);
          }
          .header-value {
            display: inline-block;
            flex: 1;
            height: 100%;
            font-size: 16px;
            font-weight: 600;
            color: var(--basic-font-color);
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
          }
        }
        .progress-item-body {
          .progress-outer {
            position: relative;
            height: 40px;
            width: 100%;
            background: var(--memory-progress-outer-bg);
            border-radius: 4px 4px 4px 4px;
            overflow: hidden;
            .progress-inner {
              position: absolute;
              height: 40px;
              left: 0;
              top: 0;
              background: linear-gradient(270deg, #6FD665 0%, #44A83A 100%);
              &::before {
                position: absolute;
                content: "";
                inset: 0;
                background-color: #ffffff;
                opacity: 0;
                animation-name: flow;
                animation-duration: 2.4s;
                animation-timing-function: cubic-bezier(0.23, 1, 0.32, 1);
                animation-iteration-count: infinite;
              }
              @keyframes flow {
                0% {
                  transform: translateX(-100%) scaleX(0);
                  opacity: 0.1;
                }
                20% {
                  transform: translateX(-100%) scaleX(0);
                  opacity: 0.5;
                }
                to {
                  transform: translateX(0) scaleX(1);
                  opacity: 0;
                }
              }
            }

            .percent {
              position: absolute;
              left: 0;
              top: 0;
              width: 100%;
              height: 100%;
              line-height: 40px;
              text-align: center;
              >span {
                display: inline-block;
              }
              .percent-value {
                height: 100%;
                line-height: 40px;
                font-size: 24px;
                font-weight: 600;
                color: var(--basic-font-color);
              }
              .percent-symbol {
                font-size: 16px;
                font-weight: 600;
                color: var(--basic-font-color);
                vertical-align: baseline;
              }
            }
          }
          
        }
        &:nth-child(n + 2) {
          margin-top: 41px;
        }
      }
    }
  }
</style>