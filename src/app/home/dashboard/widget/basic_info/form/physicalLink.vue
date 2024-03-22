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
            <th>A端资源</th>
              <td><resource-picker v-model="form.fromId" :meta="'Resource'" :readonly="true"></resource-picker></td>
            <th>B端资源</th>
            <td><resource-picker v-model="form.toId" :meta="'Resource'" :readonly="true"></resource-picker></td>
          </tr>
          <tr class="tr">
            <th>A端IP</th>
            <hite-tooltip effect="dark" :content="form.fromIp" :disabled="form.fromIp == null || form.fromIp == ''" placement="top-start">
              <td>{{ form.fromIp }}</td>
            </hite-tooltip>
            <th>B端IP</th>
            <hite-tooltip effect="dark" :content="form.toIp" :disabled="form.toIp == null || form.toIp == ''" placement="top-start">
              <td>{{ form.toIp }}</td>
            </hite-tooltip>
          </tr>
          <tr class="tr">
            <th>A端端口</th>
            <hite-tooltip effect="dark" :content="form.fromPortName" :disabled="form.fromPortName == null || form.fromPortName == ''" placement="top-start">
              <td>{{ form.fromPortName }}</td>
            </hite-tooltip>
            <th>B端端口</th>
            <hite-tooltip effect="dark" :content="form.toPortName" :disabled="form.toPortName == null || form.toPortName == ''" placement="top-start">
              <td>{{ form.toPortName }}</td>
            </hite-tooltip>
          </tr>
          <tr class="tr">
            <th>线缆类别</th>
            <hite-tooltip effect="dark" :content="form.cableType == '0'? '铜缆': form.monitorState == '1'? '光纤': '--'" :disabled="form.cableType == null || form.cableType == ''" placement="top-start">
              <td>{{ form.cableType == '0'? '铜缆': form.monitorState == '1'? '光纤': '--' }}</td>
            </hite-tooltip>
            <th>上行方向</th>
            <hite-tooltip effect="dark" :content="form.uplinkDirection" :disabled="form.uplinkDirection == null || form.uplinkDirection == ''" placement="top-start">
              <td>{{ form.uplinkDirection }}</td>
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
            <th>取数方向</th>
            <hite-tooltip effect="dark" :content="form.getDataDirection" :disabled="form.getDataDirection == null || form.getDataDirection == ''" placement="top-start">
              <td>{{ form.getDataDirection }}</td>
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
          </tr>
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
    <hite-beeper v-if="isBeeper && this.settingData.frequency != -1" type="timer" :timeout="settingData.frequency" @beep="repaintTable" ></hite-beeper>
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
  name: "serverForm",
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
        systemDesc: '',
        alarmList: []
      },
      isBeeper: false,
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
        } else {
          this.$refs.errNotice.open(res.message)
        }
      })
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
  },
};
</script>
