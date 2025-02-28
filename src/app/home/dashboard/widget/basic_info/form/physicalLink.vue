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
          <th>起点资源</th>
          <td>
            <resource-picker v-model="form.fromId" :meta="'Resource'" :readonly="true"></resource-picker>
          </td>
          <th>终点资源</th>
          <td>
            <resource-picker v-model="form.toId" :meta="'Resource'" :readonly="true"></resource-picker>
          </td>
        </tr>
        <tr class="tr">
          <th>起点地址</th>
          <hite-tooltip effect="dark" :content="form.fromIp" :disabled="form.fromIp == null || form.fromIp == ''"
                        placement="top-start">
            <td>{{ form.fromIp }}</td>
          </hite-tooltip>
          <th>终点地址</th>
          <hite-tooltip effect="dark" :content="form.toIp" :disabled="form.toIp == null || form.toIp == ''"
                        placement="top-start">
            <td>{{ form.toIp }}</td>
          </hite-tooltip>
        </tr>
        <tr class="tr">
          <th>起点端口</th>
          <hite-tooltip effect="dark" :content="form.fromPortName"
                        :disabled="form.fromPortName == null || form.fromPortName == ''" placement="top-start">
            <td>{{ form.fromPortName }}</td>
          </hite-tooltip>
          <th>终点端口</th>
          <hite-tooltip effect="dark" :content="form.toPortName"
                        :disabled="form.toPortName == null || form.toPortName == ''" placement="top-start">
            <td>{{ form.toPortName }}</td>
          </hite-tooltip>
        </tr>
        <tr class="tr">
          <th>线缆类别</th>
          <hite-tooltip effect="dark" :content="form.cableType == '0'? '铜缆': form.monitorState == '1'? '光纤': '--'"
                        :disabled="form.cableType == null || form.cableType == ''" placement="top-start">
            <td>{{ form.cableType == '0' ? '铜缆' : form.monitorState == '1' ? '光纤' : '--' }}</td>
          </hite-tooltip>
          <th>取数资源</th>
          <td>
            <hite-radio-group v-model="form.getDataDirection" :options="dataDirectionOptions" disabled />
          </td>
        </tr>
        <tr class="tr">
          <th>管理状态</th>
          <hite-tooltip effect="dark"
                        :content="form.monitorState == '0'? '停用': form.monitorState == '1'? '启用': '--'"
                        :disabled="form.monitorState == null || form.monitorState == ''" placement="top-start">
            <td>
              <!-- <hite-enum v-model="form.monitorState" enum="monitor_state"></hite-enum> -->
              <div class="alarm">
                <div class="alarm-level online" v-if="form.monitorState == '1'">启用</div>
                <div class="alarm-level offline" v-else-if="form.monitorState == '0'">停用</div>
                <div class="alarm-level" v-else>--</div>
              </div>
            </td>
          </hite-tooltip>
          <th>运行状态</th>
          <hite-tooltip effect="dark"
                        :content="form.workingState == 'online'? '在线': form.workingState == 'offline'? '离线': '未知'"
                        placement="top-start">
            <td>
              <div class="alarm">
                <div class="alarm-level online" v-if="form.workingState == 'online'">在线</div>
                <div class="alarm-level offline" v-else-if="form.workingState == 'offline'">离线</div>
                <div class="alarm-level unknown" v-else>未知</div>
              </div>
            </td>
          </hite-tooltip>
        </tr>
        <tr class="tr">
          <th>业务分类</th>
          <hite-tooltip effect="dark" :content="form.bizBusiness" :disabled="form.bizBusiness == null || form.bizBusiness == ''" placement="top-start">
            <td>{{ form.bizBusiness }}</td>
          </hite-tooltip>
        </tr>
        <tr class="tr-auto">
          <th style="border-bottom: 0 none; vertical-align: top;">描述</th>
          <el-tooltip effect="dark" :content="form.description" :disabled="!showTooltip" placement="top-start">
            <td colspan="3" style="padding-left: 0; padding-right: 0; border-bottom: 0 none;">
                <textarea readonly class="mul-line-textarea" ref="description"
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
import resourcePicker from "@/app/components/resource/picker/index.vue";
import resourceMeta from "@/app/components/meta/resource/index.vue";
import errNotice from "@/app/home/components/err-notice/index.vue"
import onSizeChanged from "@/app/home/mixins/onSizeChanged.js"

export default {
  name: "serverForm",
  mixins: [onSizeChanged],
  components: {
    resourcePicker,
    resourceMeta,
    errNotice,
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
        serialNumber: '',
        mac: '',
        description: '',
        alarmList: []
      },
      isBeeper: false,
      lineClampNum: 1,
      borderBottom: 0,
      showTooltip: false,
      dataDirectionOptions: [{
        value: 'from',
        label: '起点'
      }, {
        value: 'to',
        label: '终点'
      }, {
        value: 'both',
        label: '双向'
      }]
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
          if(this.form.description == null || this.form.description === '') {
            this.form.description = ''
          }
          if(this.$refs.description) {
            this.$refs.description.innerHTML = this.form.description
          }
        } else {
          this.$refs.errNotice.open(res.message)
        }
      })
    },
    initRemarkTd() {
      const height = this.$refs.description.offsetHeight
      this.lineClampNum = parseInt((height - 4) / 26)
      this.borderBottom = height - 4 - this.lineClampNum * 26
    },
    resetRemarkTd() {
      const height = this.$refs.description.offsetHeight
      this.lineClampNum = parseInt((height - 4) / 26)
      this.borderBottom = height - 4 - this.lineClampNum * 26
      this.$nextTick(() => {
        this.measureTextHeight()
      })
    },
    measureTextHeight() {
      const offsetWidth = this.$refs.description.offsetWidth
      const div = document.createElement('div')
      div.style.cssText="display: block;padding-left: 12px; padding-right: 12px; padding-top:4px; padding-bottom: 0px; line-height: 26px; font-size: 14px; font-weight: 400; width:" + offsetWidth + 'px; border-bottom: ' + this.borderBottom + 'px solid transparent;'
      div.innerHTML = this.form.description.replace(/\n/g, "<br/>")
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
