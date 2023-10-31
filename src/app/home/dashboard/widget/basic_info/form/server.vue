<template>
  <hite-form
    :model="form"
    label-position="left"
    label-width="120px"
    ref="form"
    class="content-form"
  >
    <main class="content">
      <hite-row>
        <hite-col :span="12">
          <hite-form-item label="资源名称" prop="resourceId">
            <!-- <resource-select
              v-model="settingData.resourceId"
              :meta="'Resource'"
              :readonly="true"
            ></resource-select> -->
            <span>{{ form.label }}</span>
          </hite-form-item>
        </hite-col>
        <hite-col :span="12">
          <hite-form-item label="资源类型">
            <resource-meta
              v-model="settingData.resourceClass"
              :root="root"
              disabled
            ></resource-meta>
          </hite-form-item>
        </hite-col>
      </hite-row>
      <hite-row>
        <hite-col :span="12">
          <hite-form-item label="管理IP">
            <span>{{ form.ip }}</span>
          </hite-form-item>
        </hite-col>
        <hite-col :span="12">
          <hite-form-item label="厂商">
            <span>{{ form.manufacturer }}</span>
          </hite-form-item>
        </hite-col>
      </hite-row>
      <hite-row>
        <hite-col :span="12">
          <hite-form-item label="操作系统">
            <span>{{ form.os }}</span>
          </hite-form-item>
        </hite-col>
        <hite-col :span="12">
          <hite-form-item label="型号">
            <span>{{ form.model }}</span>
          </hite-form-item>
        </hite-col>
      </hite-row>
      <hite-row>
        <hite-col :span="12">
          <hite-form-item label="运行时长">
            <span>{{ form.upTime }}</span>
          </hite-form-item>
        </hite-col>
        <hite-col :span="12">
          <hite-form-item label="序列号">
            <span>{{ form.serialNumber }}</span>
          </hite-form-item>
        </hite-col>
      </hite-row>
      <hite-row>
        <hite-col :span="12">
          <hite-form-item label="运行状态">
            <div class="alarm">
              <div class="alarm-level online" v-if="form.workingState == 'online'">在线</div>
              <div class="alarm-level offline" v-else-if="form.workingState == 'offline'">离线</div>
              <div class="alarm-level unknown" v-else>未知</div>
            </div>
          </hite-form-item>
        </hite-col>
        <hite-col :span="12">
          <hite-form-item label="实时告警">
            <div class="alarm">
              <div class="alarm-level urgency">{{ urgencyCount }}</div>
              <div class="alarm-level senior">{{ seniorCount }}</div>
              <div class="alarm-level lurgency">{{ lurgencyCount }}</div>
              <div class="alarm-level general">{{ generalCount }}</div>
              <div class="alarm-level hint">{{ hintCount }}</div>
            </div>
          </hite-form-item>
        </hite-col>
        <hite-col :span="12">
          <hite-form-item label="MAC地址">
            <span>{{ form.mac }}</span>
          </hite-form-item>
        </hite-col>
      </hite-row>
      <hite-row>
        <hite-col :span="24">
          <hite-form-item label="系统描述">
            <div class="mul-line-text">
              {{ form.systemDesc }}
            </div>
          </hite-form-item>
        </hite-col>
      </hite-row>
    </main>
    <hite-beeper v-if="isBeeper" type="timer" :timeout="settingData.frequency" @beep="repaitTable" ></hite-beeper>
    <hite-beeper type="websocket" topics="alarm_change" @beep="repaitTable"></hite-beeper>
  </hite-form>
</template>
<script>
import widgetService from '@/api/home/widget/widgetService.js';
import ResourceSelect from "@/app/components/resource/select/index.vue";
import resourceMeta from "@/app/components/meta/resource/index.vue";

export default {
  name: "serverForm",
  components: {
    ResourceSelect,
    resourceMeta,
  },
  props: {
    settingData: {
      type: Object,
    },
  },
  data() {
    return {
      root: "",
      form: {
        label: '',
        ip: '',
        manufacturer: '',
        os: '',
        model: '',
        upTime: '',
        serialNumber: '',
        mac: '',
        systemDesc: '',
        alarmList: []
      },
      isBeeper: false,
      urgencyCount: 0,
      seniorCount: 0,
      lurgencyCount: 0,
      generalCount: 0,
      hintCount: 0,
    };
  },
  mounted() {
    this.init();
  },
  methods: {
    init() {
      this.$nextTick(() => {
        widgetService.queryWidgetByName('basic_info', {
          resourceClass: this.settingData.resourceClass,
          resourceId: this.settingData.resourceId,
          config: this.settingData,
        }).then(res => {
          if(res.status == 200) {
            this.form = res.data[0]
            this.urgencyCount = 0
            this.seniorCount = 0
            this.lurgencyCount = 0
            this.generalCount = 0
            this.hintCount = 0
            this.calcUpTime(this.form)
            this.form.alarmList.forEach(item => {
              if (item.alarmLevel == "1") {
                this.hintCount++
              } else if (item.alarmLevel == "2") {
                this.generalCount++
              } else if (item.alarmLevel == "3") {
                this.lurgencyCount++
              } else if (item.alarmLevel == "4") {
                this.seniorCount++
              } else if (item.alarmLevel == "5") {
                this.urgencyCount++
              }
            })
            this.isBeeper = true
          } else {
            this.$message.error(res.message);
          }
        })
      })
    },
    repaitTable() {
      widgetService.queryWidgetByName('basic_info', {
        resourceClass: this.settingData.resourceClass,
        resourceId: this.settingData.resourceId,
        config: this.settingData,
      }).then(res => {
        if(res.status == 200) {
          this.form = res.data[0]
          this.urgencyCount = 0
          this.seniorCount = 0
          this.lurgencyCount = 0
          this.generalCount = 0
          this.hintCount = 0
          this.calcUpTime(this.form)
          this.form.alarmList.forEach(item => {
            if (item.alarmLevel == "1") {
              this.hintCount++
            } else if (item.alarmLevel == "2") {
              this.generalCount++
            } else if (item.alarmLevel == "3") {
              this.lurgencyCount++
            } else if (item.alarmLevel == "4") {
              this.seniorCount++
            } else if (item.alarmLevel == "5") {
              this.urgencyCount++
            }
          })
        } else {
          this.$message.error(res.message);
        }
      })
    },
    calcUpTime(item) {
      const current = new Date().getTime()
      const interval = (current - item.collectionTime) / 1000
      const day = Math.floor((item.collectionValue / 100 + interval) / (24 * 60 * 60))
      const excessSecond = (item.collectionValue / 100 + interval) % (24 * 60 * 60)
      const hour = Math.floor(excessSecond / (60 * 60))
      const minuter = Math.floor(excessSecond % (60 * 60) / 60)
      const second = Math.floor((excessSecond % (60 * 60) % 60))
      let res = day + '天' + hour + '小时' + minuter + '分'
      item.upTime = res
    }
  },
};
</script>
<style lang="scss" scoped>
  .el-form-item {
    ::v-deep {
      .el-form-item__content {
        .mul-line-text {
          display: inline-block;
          color: var(--basic-font-color);
        }
      }
    }
  }

  .alarm {
    display: flex;
    justify-content: flex-start;
    align-items: center;
    .alarm-level {
      position: relative;
      padding-left: 14px;
      padding-right: 10px;
      color: var(--basic-font-color);
      &::before {
        content: '';
        position: absolute;
        left: 0;
        top: 50%;
        transform: translateY(-50%);
        width: 10px;
        height: 10px;
        border-radius: 50%;
      }
      &.urgency {
        &::before {
          background: #F84040;
        }
      }
      &.senior {
        &::before {
          background: #AC2DE9;
        }
      }
      &.lurgency {
        &::before {
          background: #F88240;
        }
      }
      &.general {
        &::before {
          background: #F2EB40;
        }
      }
      &.hint {
        &::before {
          background: #44B2FF;
        }
      }
      &.online {
        &::before {
          background: #339F28;
        }
      }
      &.offline {
        &::before {
          background: #EC3F3F;
        }
      }
      &.unknown {
        &::before {
          background: #D9D9D9;
        }
      }
    }
  }
</style>
