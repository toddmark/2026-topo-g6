<template>
  <hite-form
    :model="form"
    label-position="left"
    label-width="90px"
    ref="form"
    class="content-form"
  >
    <main class="content">
      <table border="0" class="table">
        <tbody class="table-body">
          <tr class="tr">
            <th>资源名称</th>
            <hite-tooltip effect="dark" :content="form.label" :disabled="form.label == null || form.label == ''" placement="top-start">
              <td>{{ form.label }}</td>
            </hite-tooltip>
            <th>资源类型</th>
            <hite-tooltip effect="dark" :content="__getMetaLabel(settingData.resourceClass)"  :disabled="__getMetaLabel(settingData.resourceClass) == null || __getMetaLabel(settingData.resourceClass) == ''" placement="top-start">
              <td>{{ __getMetaLabel(settingData.resourceClass) }}</td>
            </hite-tooltip>
          </tr>
          <tr class="tr">
            <th>管理IP</th>
            <hite-tooltip effect="dark" :content="form.ip" :disabled="form.ip == null || form.ip == ''" placement="top-start">
              <td>{{ form.ip }}</td>
            </hite-tooltip>
            <th>厂商</th>
            <hite-tooltip effect="dark" :disabled="form.manufacturer == null || form.manufacturer == ''" placement="top-start">
              <span slot="content">
                {{ $store.getters.dictionaryInfo['network_manufacturer'].options.find(v => v.value == form.manufacturer)!=null? $store.getters.dictionaryInfo['network_manufacturer'].options.find(v => v.value == form.manufacturer).label: form.manufacturer }}
              </span>
              <td>
                <hite-enum v-model="form.manufacturer" enum="network_manufacturer"></hite-enum>
              </td>
            </hite-tooltip>
          </tr>
          <tr class="tr">
            <th>MAC地址</th>
            <hite-tooltip effect="dark" :content="form.mac" :disabled="form.mac == null || form.mac == ''" placement="top-start">
              <td>{{ form.mac }}</td>
            </hite-tooltip>
            <th>型号</th>
            <hite-tooltip effect="dark" :content="form.model" :disabled="form.model == null || form.model == ''" placement="top-start">
              <td>{{ form.model }}</td>
            </hite-tooltip>
          </tr>
          <tr class="tr">
            <th>设备名称</th>
            <hite-tooltip effect="dark" :content="form.hostname" :disabled="form.hostname == null || form.hostname == ''" placement="top-start">
              <td>{{ form.hostname }}</td>
            </hite-tooltip>
            <th>序列号</th>
            <hite-tooltip effect="dark" :content="form.serialNumber" :disabled="form.serialNumber == null || form.serialNumber == ''" placement="top-start">
              <td>{{ form.serialNumber }}</td>
            </hite-tooltip>
          </tr>
          <tr class="tr">
            <th>管理状态</th>
            <hite-tooltip effect="dark" :content="form.monitorState == '0'? '停用': form.monitorState == '1'? '启用': '--'" :disabled="form.monitorState == null || form.monitorState == ''" placement="top-start">
              <td>
                <!-- <hite-enum v-model="form.monitorState" enum="monitor_state"></hite-enum> -->
                <div class="alarm">
                  <div class="alarm-level online" v-if="form.monitorState == '1'">启用</div>
                  <div class="alarm-level offline" v-else-if="form.monitorState == '0'">停用</div>
                  <div class="alarm-level" v-else>--</div>
                </div>
              </td>
            </hite-tooltip>
            <th>硬件版本</th>
            <hite-tooltip effect="dark" :content="form.hwVersion" :disabled="form.hwVersion == null || form.hwVersion == ''" placement="top-start">
              <td>{{ form.hwVersion }}</td>
            </hite-tooltip>
          </tr>
          <tr class="tr">    
            <th>运行状态</th>
            <hite-tooltip effect="dark" :content="form.workingState == 'online'? '在线': form.workingState == 'offline'? '离线': '未知'" placement="top-start">
              <td>
                <div class="alarm">
                  <div class="alarm-level online" v-if="form.workingState == 'online'">在线</div>
                  <div class="alarm-level offline" v-else-if="form.workingState == 'offline'">离线</div>
                  <div class="alarm-level unknown" v-else>未知</div>
                </div>
              </td>
            </hite-tooltip>
            <th>软件版本</th>
            <hite-tooltip effect="dark" :content="form.swVersion" :disabled="form.swVersion == null || form.swVersion == ''" placement="top-start">
              <td>{{ form.swVersion }}</td>
            </hite-tooltip>
          </tr>
          <tr class="tr">
            <th>运行时长</th>
            <hite-tooltip effect="dark" :content="form.upTime" :disabled="form.upTime == null || form.upTime == ''" placement="top-start">
              <td>{{ form.upTime }}</td>
            </hite-tooltip>
            <!-- <th>端口数量</th>
            <hite-tooltip effect="dark" :content="form.portNum" :disabled="form.portNum == null || form.portNum == ''" placement="top-start">
              <td>{{ form.portNum }}</td>
            </hite-tooltip> -->
          </tr>
          <!-- <tr class="tr">
            <th>实时告警</th>
            <hite-tooltip effect="dark" placement="top-start">
              <td slot="content">
                <div class="alarm-tooltip">
                  <div class="alarm-level urgency">{{ urgencyCount }}</div>
                  <div class="alarm-level senior">{{ seniorCount }}</div>
                  <div class="alarm-level lurgency">{{ lurgencyCount }}</div>
                  <div class="alarm-level general">{{ generalCount }}</div>
                  <div class="alarm-level hint">{{ hintCount }}</div>
                </div> 
              </td>
              <td>
                <div class="alarm">
                  <div class="alarm-level urgency">{{ urgencyCount }}</div>
                  <div class="alarm-level senior">{{ seniorCount }}</div>
                  <div class="alarm-level lurgency">{{ lurgencyCount }}</div>
                  <div class="alarm-level general">{{ generalCount }}</div>
                  <div class="alarm-level hint">{{ hintCount }}</div>
                </div> 
              </td>
            </hite-tooltip>
          </tr> -->
          <tr class="tr">
            <th>描述</th>
            <hite-tooltip effect="dark" :content="form.systemDesc" :disabled="form.systemDesc == null || form.systemDesc == ''" placement="top-start">
              <td colspan="3" style="padding-left: 0; padding-right: 0;">
                <textarea v-model="form.systemDesc" readonly class="mul-line-textarea">
                </textarea>
              </td>
            </hite-tooltip>
          </tr>
        </tbody>
      </table>
    </main>
    <hite-beeper v-if="isBeeper && this.settingData.frequency != -1" type="timer" :timeout="settingData.frequency" @beep="repaitTable"></hite-beeper>
    <hite-beeper type="websocket" topics="alarm_change" @beep="repaitTable"></hite-beeper>
    <err-notice ref="errNotice"></err-notice>
  </hite-form>
</template>
<script>
import widgetService from '@/api/home/widget/widgetService.js';
import resourcePicker from "@/app/components/resource/picker/index.vue";
import resourceMeta from "@/app/components/meta/resource/index.vue";
import errNotice from "@/app/home/components/err-notice/index.vue"

export default {
  name: "networkForm",
  components: {
    resourcePicker,
    resourceMeta,
    errNotice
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
        mac: '',
        model: '',
        upTime: '',
        serialNumber: '',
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
        widgetService.queryWidgetByName.call(this, 'basic_info', {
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
              if (item.alarmLevel == 1) {
                this.hintCount += item.count
              } else if (item.alarmLevel == 2) {
                this.generalCount += item.count
              } else if (item.alarmLevel == 3) {
                this.lurgencyCount += item.count
              } else if (item.alarmLevel == 4) {
                this.seniorCount += item.count
              } else if (item.alarmLevel == 5) {
                this.urgencyCount += item.count
              }
            })
            this.isBeeper = true
          } else {
            this.$refs.errNotice.open(res.message)
          }
        })
      })
    },
    repaitTable() {
      widgetService.queryWidgetByName.call(this, 'basic_info', {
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
            if (item.alarmLevel == 1) {
              this.hintCount += item.count
            } else if (item.alarmLevel == 2) {
              this.generalCount += item.count
            } else if (item.alarmLevel == 3) {
              this.lurgencyCount += item.count
            } else if (item.alarmLevel == 4) {
              this.seniorCount += item.count
            } else if (item.alarmLevel == 5) {
              this.urgencyCount += item.count
            }
          })
        } else {
          this.$refs.errNotice.open(res.message)
        }
      })
    },
    calcUpTime(item) {
      if(item.collectionTime != null) {
        const current = new Date().getTime()
        const interval = (current - item.collectionTime) / 1000
        const day = Math.floor((item.collectionValue / 100 + interval) / (24 * 60 * 60))
        const excessSecond = (item.collectionValue / 100 + interval) % (24 * 60 * 60)
        const hour = Math.floor(excessSecond / (60 * 60))
        const minuter = Math.floor(excessSecond % (60 * 60) / 60)
        let res = "";

        if (day) {
          res += `${day}天`;
        }

        if (hour) {
          res += `${hour}小时`;
        }

        if (minuter) {
          res += `${minuter}分`;
        }

        item.upTime = res
      } else {
        item.upTime = ''
      }
    }
  }
};
</script>
<style lang="scss" scoped>
  .table {
    width: 100%;
    border-bottom: solid 1px var(--el-collapse-item-border-color);
    border-collapse:collapse;
    table-layout: fixed;
    .table-body {
      width: 100%;
      .tr {
        >th, >td {
          padding-top: 0;
          padding-bottom: 0;
          padding-left: 12px;
          padding-right: 12px;
          font-size: 14px;
          font-weight: 400;
          height: 36px;
          line-height: 36px;
          color: var(--basic-font-color);
          vertical-align: middle;
          border: solid 1px var(--el-collapse-item-border-color);
        }
        th {
          width: 95px;
          font-weight: 600;
          text-align: left;
          white-space: nowrap;
          background: var(--el-collapse-item__header-bg);
          &:first-of-type {
            border-left: 0 none;
          }
        }
        td {
          text-align: left;
          overflow: hidden; 
          white-space: nowrap;
          text-overflow: ellipsis;
          background: var(--basic-bg-color);
          &:last-of-type {
            border-right: 0 none;
          }
        }
        &:first-of-type {
          >th, >td {
            border-top: 0 none;
          }
        }
        .mul-line-textarea {
          display: block;
          margin: 0;
          width: 100%;
          height: 70px;
          padding-left: 12px;
          padding-right: 12px;
          line-height: 26px;
          font-size: 14px;
          font-weight: 400;
          color: var(--basic-font-color);
          background: var(--basic-bg-color);
          border: 0 none;
          resize: none;
          overflow-x: hidden;
          overflow-y: auto;
          &:focus-visible {
            outline: none;
          }
        }
      }
    }
  }
  .alarm, .alarm-tooltip {
    display: flex;
    justify-content: flex-start;
    align-items: center;
    .alarm-level {
      position: relative;
      padding-left: 14px;
      padding-right: 10px;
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
    &.alarm {
      .alarm-level {
        color: var(--basic-font-color);
      }
    }
  }
</style>
