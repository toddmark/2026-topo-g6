<template>
  <hite-form
    :model="form"
    label-position="left"
    label-width="90px"
    ref="form"
    class="content-form"
  >
    <main class="content">
      <table border="0" class="base_info-table">
        <tbody class="table-body" ref="tableBody">
          <tr class="tr">
            <th>资源名称</th>
            <hite-tooltip effect="dark" :content="form.label" :disabled="form.label == null || form.label == ''" placement="top-start">
              <td>{{ form.label }}</td>
            </hite-tooltip>
            <th>资源类型</th>
            <hite-tooltip effect="dark" :content="__getMetaLabel(form.metaClass)"  :disabled="__getMetaLabel(form.metaClass) == null || __getMetaLabel(form.metaClass) == ''" placement="top-start">
              <td>{{ __getMetaLabel(form.metaClass) }}</td>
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
            <th style="border-bottom: 0 none; vertical-align: top;">系统描述</th>
            <hite-tooltip effect="dark" :content="form.systemDesc" :disabled="form.systemDesc == null || form.systemDesc == ''" placement="top-start">
              <td colspan="3" style="padding-left: 0; padding-right: 0; border-bottom: 0 none;">
                <textarea v-model="form.systemDesc" readonly class="mul-line-textarea" :style="'padding-top:4px;-webkit-line-clamp:' + lineClampNum + ';height:' + remarkTdHeight + 'px;'">
                </textarea>
              </td>
            </hite-tooltip>
          </tr>
        </tbody>
      </table>
    </main>
    <hite-beeper v-if="isBeeper && this.settingData.frequency != -1" type="timer" :timeout="settingData.frequency" @beep="repaintTable"></hite-beeper>
    <hite-beeper type="websocket" topics="alarm_change" @beep="repaintTable"></hite-beeper>
    <err-notice ref="errNotice"></err-notice>
  </hite-form>
</template>
<script>
import widgetService from '@/api/home/widget/widgetService.js';
import resourcePicker from "@/app/components/resource/picker/index.vue";
import resourceMeta from "@/app/components/meta/resource/index.vue";
import errNotice from "@/app/home/components/err-notice/index.vue"
import { debounce } from "lodash";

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
      lineClampNum: 3,
      remarkTdHeight: 36,
      resizeObserver:null
    };
  },
  mounted() {
    this.init();
    this.watchRemarkTd()
  },
  beforeDestroy() {
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }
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
    repaintTable() {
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
    },
    watchRemarkTd() {
      if(!this.resizeObserver) {
        this.resizeObserver = new ResizeObserver(items => {
          items.forEach(() => {
            this.resetRemarkTd()
          })
        });
        this.$nextTick(() => {
          this.resizeObserver.observe(this.$refs.tableBody);
        })
      }
    },
    resetRemarkTd: debounce(function () {
      if(this.$refs.tableBody) {
        const height = this.$refs.tableBody.offsetHeight
        this.remarkTdHeight = height - 7* 37 - 1
        this.lineClampNum = parseInt(this.remarkTdHeight / 26)
      }
    }, 200),
  }
};
</script>
