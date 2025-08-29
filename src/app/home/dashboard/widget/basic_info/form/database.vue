<template>
  <hite-form
    :model="form"
    label-position="left"
    label-width="90px"
    ref="form"
    class="content-form"
  >
    <main class="content" ref="tableBody">
      <table border="0" class="base_info-table">
        <tbody class="table-body">
        <tr class="tr">
          <th>资源名称</th>
          <hite-tooltip effect="dark" :content="form.label" :disabled="form.label == null || form.label == ''"
                        placement="top-start">
            <td>{{ form.label }}</td>
          </hite-tooltip>
          <th>资源类型</th>
          <hite-tooltip effect="dark" :content="__getMetaLabel(form.metaClass)"
                        :disabled="__getMetaLabel(form.metaClass) == null || __getMetaLabel(form.metaClass) == ''"
                        placement="top-start">
            <td>{{ __getMetaLabel(form.metaClass) }}</td>
          </hite-tooltip>
        </tr>
        <tr class="tr">
          <th>管理IP</th>
          <hite-tooltip effect="dark" :content="form.ip" :disabled="form.ip == null || form.ip == ''"
                        placement="top-start">
            <td>{{ form.ip }}</td>
          </hite-tooltip>
          <th>厂商</th>
          <hite-tooltip effect="dark" :content="__translateByEnum('network_manufacturer', form.manufacturer)" :disabled="form.manufacturer == null || form.manufacturer == ''"
                        placement="top-start">
              <td>
                <hite-enum v-model="form.manufacturer" enum="network_manufacturer"></hite-enum>
              </td>
            </hite-tooltip>
          </tr>
          <!-- <tr class="tr">
            <th>MAC地址</th>
            <hite-tooltip effect="dark" :content="form.mac" :disabled="form.mac == null || form.mac == ''" placement="top-start">
              <td>{{ form.mac }}</td>
            </hite-tooltip>
            <th>型号</th>
            <hite-tooltip effect="dark" :content="form.model" :disabled="form.model == null || form.model == ''" placement="top-start">
              <td>{{ form.model }}</td>
            </hite-tooltip>
          </tr> -->
          <tr class="tr">
            <th>实例</th>
            <hite-tooltip effect="dark" :content="form.instanceName" :disabled="form.instanceName == null || form.instanceName == ''" placement="top-start">
              <td>{{ form.instanceName }}</td>
            </hite-tooltip>
            <th>版本</th>
            <hite-tooltip effect="dark" :content="form.releaseVersion" :disabled="form.releaseVersion == null || form.releaseVersion == ''" placement="top-start">
              <td>{{ form.releaseVersion }}</td>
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
            <th>承载主机</th>
            <hite-tooltip effect="dark" :content="form.hostId" :disabled="form.hostId == null || form.hostId == ''" placement="top-start">
              <td>
                <resource-label v-model="form.hostId"></resource-label>
              </td>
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
            <th>端口</th>
            <hite-tooltip effect="dark" :content="form.servicePort" :disabled="form.servicePort == null || form.servicePort == ''" placement="top-start">
              <td>{{ form.servicePort }}</td>
            </hite-tooltip>
          </tr>
          <tr class="tr-auto">
            <th style="border-bottom: 0 none; vertical-align: top;">系统描述</th>
            <el-tooltip effect="dark" :content="form.systemDesc" :disabled="!showTooltip" placement="top-start">
              <td colspan="3" style="padding-left: 0; padding-right: 0; border-bottom: 0 none;">
                <textarea readonly class="mul-line-textarea" ref="systemDesc"
                  :style="'border-bottom: ' + borderBottom + 'px solid transparent;-webkit-line-clamp:' + lineClampNum">
                </textarea>
            </td>
          </el-tooltip>
        </tr>
        </tbody>
      </table>
    </main>
    <hite-beeper v-if="isBeeper && this.settingData.frequency != -1" type="timer" :timeout="settingData.frequency"
                 @beep="repaintTable"></hite-beeper>
    <err-notice ref="errNotice"></err-notice>
  </hite-form>
</template>
<script>
import widgetService from '@/api/home/widget/widgetService.js';
import resourceMeta from "@/app/components/meta/resource/index.vue";
import errNotice from "@/app/home/components/err-notice/index.vue"
import onSizeChanged from "@/app/home/mixins/onSizeChanged.js"
import resourceLabel from "@/app/components/resource/label/index.vue";

export default {
  name: "databaseForm",
  mixins: [onSizeChanged],
  components: {
    resourceMeta,
    errNotice,
    resourceLabel,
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
      lineClampNum: 1,
      borderBottom: 0,
      showTooltip: false
    };
  },
  mounted() {
    this.initRemarkTd()
    this.init();
  },
  methods: {
    init() {
      this.repaintTable().then(() => {
        if(this.$refs.tableBody) {
          this.$watchSizeChanged(this.$refs.tableBody, this.resetRemarkTd, 200);
        }
        this.isBeeper = true
      })
    },
    repaintTable() {
      return widgetService.queryWidgetByName.call(this, 'basic_info', {
        resourceClass: this.settingData.resourceClass,
        resourceId: this.settingData.resourceId,
        config: this.settingData,
      }).then(res => {
        if (res.status == 200) {
          this.form = res.data[0]
          if(this.form.systemDesc == null || this.form.systemDesc === '') {
            this.form.systemDesc = ''
          }
          if(this.$refs.systemDesc) {
            this.$refs.systemDesc.innerHTML = this.form.systemDesc
          }
          this.calcUpTime(this.form)
        } else {
          this.$refs.errNotice.open(res.message)
        }
      })
    },
    calcUpTime(item) {
      if (item.collectionTime != null) {
        const current = new Date().getTime()
        const interval = (current - item.collectionTime) / 1000
        const day = Math.floor((item.collectionValue / 100 + interval) / (24 * 60 * 60))
        const excessSecond = (item.collectionValue / 100 + interval) % (24 * 60 * 60)
        const hour = Math.floor(excessSecond / (60 * 60))
        const minuter = Math.floor(excessSecond % (60 * 60) / 60)
        let res = day + '天' + hour + '小时' + minuter + '分'
        item.upTime = res
      } else {
        item.upTime = ''
      }
    },
    initRemarkTd() {
      const height = this.$refs.systemDesc.offsetHeight
      this.lineClampNum = parseInt((height - 4) / 26)
      this.borderBottom = height - 4 - this.lineClampNum * 26
    },
    resetRemarkTd() {
      const height = this.$refs.systemDesc.offsetHeight
      this.lineClampNum = parseInt((height - 4) / 26)
      this.borderBottom = height - 4 - this.lineClampNum * 26
      this.$nextTick(() => {
        this.measureTextHeight()
      })
    },
    measureTextHeight() {
      const offsetWidth = this.$refs.systemDesc.offsetWidth
      const div = document.createElement('div')
      div.style.cssText="display: block;padding-left: 12px; padding-right: 12px; padding-top:4px; padding-bottom: 0px; line-height: 26px; font-size: 14px; font-weight: 400; width:" + offsetWidth + 'px; border-bottom: ' + this.borderBottom + 'px solid transparent;'
      div.innerHTML = this.form.systemDesc.replace(/\n/g, "<br/>")
      document.body.appendChild(div);
      // 获取高度
      const height = div.offsetHeight;
      document.body.removeChild(div);
      const rows = (height - 4 - this.borderBottom) / 26
      if(rows > this.lineClampNum) {
        this.showTooltip = true
      } else {
        this.showTooltip = false
      }
    }
  },
};
</script>
