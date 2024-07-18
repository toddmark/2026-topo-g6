<template>
  <div class="timelineChart-container">
    <div class="chart-wrapper">
      <div class="chart-head">
        <div class="alarm-level" :class="{active: currLevelArr.includes(5)}" v-if="settingData.alarmLevel.includes(5)"
             @click="filterAlarm(5)">
          <div class="alarm-level-count">
            <turn-page :value="urgencyCount" color="#EC3F3F" :moreColor="__getAlarmLevelColorValue(5)"/>
          </div>
          <div class="alarm-level-label">
            <span>紧急</span>
            <i class="level-check iconfont">&#xe63a;</i>
          </div>
        </div>
        <div class="alarm-level" :class="{active: currLevelArr.includes(4)}" v-if="settingData.alarmLevel.includes(4)"
             @click="filterAlarm(4)">
          <div class="alarm-level-count">
            <turn-page :value="seniorCount" color="#C23AB5" :moreColor="__getAlarmLevelColorValue(4)"/>
          </div>
          <div class="alarm-level-label">
            <span>高级</span>
            <i class="level-check iconfont">&#xe63a;</i>
          </div>
        </div>
        <div class="alarm-level" :class="{active: currLevelArr.includes(3)}" v-if="settingData.alarmLevel.includes(3)"
             @click="filterAlarm(3)">
          <div class="alarm-level-count">
            <turn-page :value="lurgencyCount" color="#E77913" :moreColor="__getAlarmLevelColorValue(3)"/>
          </div>
          <div class="alarm-level-label">
            <span>普通</span>
            <i class="level-check iconfont">&#xe63a;</i>
          </div>
        </div>
        <div class="alarm-level" :class="{active: currLevelArr.includes(2)}" v-if="settingData.alarmLevel.includes(2)"
             @click="filterAlarm(2)">
          <div class="alarm-level-count">
            <turn-page :value="generalCount" color="#D9C300" :moreColor="__getAlarmLevelColorValue(2)"/>
          </div>
          <div class="alarm-level-label">
            <span>警告</span>
            <i class="level-check iconfont">&#xe63a;</i>
          </div>
        </div>
        <div class="alarm-level" :class="{active: currLevelArr.includes(1)}" v-if="settingData.alarmLevel.includes(1)"
             @click="filterAlarm(1)">
          <div class="alarm-level-count">
            <turn-page :value="hintCount" color="#2D9EED" :moreColor="__getAlarmLevelColorValue(1)"/>
          </div>
          <div class="alarm-level-label">
            <span>提示</span>
            <i class="level-check iconfont">&#xe63a;</i>
          </div>
        </div>
        <div class="alarm-level" :class="{active: currLevelArr.includes(0)}"
             v-if="settingData.showRecentRecoverInterval" @click="filterAlarm(0)">
          <div class="alarm-level-count">
            <turn-page :value="normalCount" color="#52BC47" moreColor="#52BC47"/>
          </div>
          <div class="alarm-level-label">
            <span>近{{ settingData.recentRecoverInterval }}h恢复</span>
            <i class="level-check iconfont">&#xe63a;</i>
          </div>
        </div>
      </div>
      <div class="alarm-type-wrapper">
        <span class="alarm-type-title">告警类型：</span>
        <div class="alarm-types">
          <div class="alarm-type-label" v-for="item in settingData.alarmType"
               :class="{active: currTypeArr.includes(item)}" @click="filterType(item)" :key="item">
            <hite-enum :value="item" enum="monitor_detector_type" class="type-name"></hite-enum>
            <i class="level-check iconfont">&#xe63a;</i>
          </div>
        </div>
      </div>
      <div class="chart-body">
        <template v-if="tempForm && tempForm.length > 0">
          <div class="alarm-item-wrapper">
            <div class="alarm-item" v-for="item in tempForm" :key="item.id">
              <div class="alarm-item-line">
                <div class="alarm-item-line-ball-outer"
                     :class="[getLevelStatusOuterBorder(item.alarmStatus === 'RECOVER'? -1: item.alarmLevel), { 'below-ball': (item.isFirstToday || item.isFirstYesterday) }]">
                  <!-- <div :class="['alarm-item-line-ball', getLevelStatusColor(item.alarmStatus === 'RECOVER'? -1: item.alarmLevel) ]">!</div> -->
                  <div
                    :class="['alarm-item-line-ball', item.alarmStatus === 'RECOVER'? 'normal': __getAlarmLevelColor(item.alarmLevel)]">
                    !
                  </div>
                </div>
              </div>
              <div class="alarm-item-body">
                <span class="head-top" v-if="item.isFirstToday">今天</span>
                <span class="head-top" v-else-if="item.isFirstYesterday">昨日</span>
                <div class="alarm-item-body-head">
                  <div class="head-left">
                    {{
                      (isToday(item.createdTime) === 0 || isToday(item.createdTime) === -1) ? formatterTime(item.createdTime, 'HH:mm:ss') : formatterTime(item.createdTime)
                    }}
                  </div>
                  <div class="head-center">
                    <span class="head-center-title">
                      告警名称：
                    </span>
                    <hite-tooltip effect="dark" :content="item.alarmLabel"
                                  :disabled="item.alarmLabel == null || item.alarmLabel == ''" placement="top-start">
                      <span class="head-center-text-router" @click="goAlarmDetail(item)" v-if="adaptive">
                        {{ item.alarmLabel }}
                      </span>
                      <span class="head-center-text" v-else>{{ item.alarmLabel }}</span>
                    </hite-tooltip>
                  </div>
                  <div class="head-right">
                    <div class="head-right-item">
                      <template v-if="$hasPermission('monitor:alarm:recover')">
                        <i class="icon-item icon-item-disabled iconfont" title="确认"
                           v-if="item.alarmStatus === 'RECOVER'">&#xe630;</i>
                        <i class="icon-item iconfont" title="确认" @click="ensureAlarm(item)" v-else>&#xe630;</i>
                      </template>
                      <i class="icon-item iconfont" title="留言" v-if="$hasPermission('monitor:alarm:message')" @click="popConfirmAlarm(item)">&#xe6a4;</i>
                    </div>
                  </div>
                </div>
                <div class="alarm-item-body-content">
                  <div class="content-row">
                    <div class="content-item" v-if="item.alarmType == 'perf'">
                      <span class="content-item-title">
                        指标名称：
                      </span>
                      <hite-tooltip effect="dark" :content="item.indicatorLabel"
                                    :disabled="item.indicatorLabel == null || item.indicatorLabel == ''"
                                    placement="top-start">
                        <span class="content-item-text">
                          {{ item.indicatorLabel }}
                        </span>
                      </hite-tooltip>
                    </div>
                    <div class="content-item">
                      <span class="content-item-title">
                        告警类型：
                      </span>
                      <span class="content-item-text">
                        <hite-enum
                          :value="item.alarmType"
                          enum="monitor_detector_type"
                        ></hite-enum>
                      </span>
                    </div>
                    <div class="content-item">
                      <span class="content-item-title">
                        持续时长：
                      </span>
                      <hite-tooltip effect="dark" :content="item.duration"
                                    :disabled="item.duration == null || item.duration == ''" placement="top-start">
                        <span class="content-item-text">
                          {{ item.duration }}
                        </span>
                      </hite-tooltip>
                    </div>
                    <div class="content-item" v-if="item.alarmStatus === 'RECOVER'">
                      <span class="content-item-title">
                        恢复时间：
                      </span>
                      <hite-tooltip effect="dark" :content="formatterTime(item.recoverTime)"
                                    :disabled="item.recoverTime == null || item.recoverTime == ''"
                                    placement="top-start">
                        <span class="content-item-text">
                          {{ formatterTime(item.recoverTime) }}
                        </span>
                      </hite-tooltip>
                    </div>
                    <div class="content-item" v-if="item.alarmStatus === 'RECOVER'">
                      <span class="content-item-title">
                        恢复原因：
                      </span>
                      <span class="content-item-text">
                        <hite-enum
                          :value="item.recoverReason"
                          enum="alarm_recover_reason"
                        ></hite-enum>
                      </span>
                    </div>
                  </div>
                  <div class="content-row" v-if="item.alarmType == 'trap'">
                    <div class="content-item content-item-auto">
                      <span class="content-item-title">
                        主题：
                      </span>
                      <span class="content-item-text-rows">
                        {{ item.alarmValue ? JSON.parse(item.alarmValue).label : '' }}
                      </span>
                    </div>
                  </div>
                  <div class="content-row" v-if="item.alarmType == 'syslog'">
                    <div class="content-item content-item-auto">
                      <span class="content-item-title">
                        日志内容：
                      </span>
                      <span class="content-item-text-rows">
                        {{ item.alarmValue ? JSON.parse(item.alarmValue).content : '' }}
                      </span>
                    </div>
                  </div>
                  <div class="content-row" v-if="item.alarmType == 'ip'">
                    <div class="content-item content-item-auto"
                         v-if="item.alarmValue != null && item.alarmValue != '' && JSON.parse(item.alarmValue).whitelisted">
                      <span class="content-item-title">
                        准入名单：
                      </span>
                      <span class="content-item-text-rows">
                        {{
                          item.detectorExpression ? ('[' + item.detectorExpression.ip + '][' + item.detectorExpression.mac + '][' + item.detectorExpression.linkIp + '][' + item.detectorExpression.linkPort + ']') : '--'
                        }}
                      </span>
                    </div>
                  </div>
                  <div class="content-row" v-if="item.alarmType == 'ip'">
                    <div class="content-item  content-item-auto">
                      <span class="content-item-title">
                        当前数据：
                      </span>
                      <span class="content-item-text-rows">
                        {{
                          item.alarmValue != null && item.alarmValue != '' ? ('[' + JSON.parse(item.alarmValue).ip + '][' + JSON.parse(item.alarmValue).mac + '][' + JSON.parse(item.alarmValue).linkIp + '][' + JSON.parse(item.alarmValue).linkPort + ']') : '--'
                        }}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </template>
        <div class="no-message" v-else>
          <div class="no-msg-wrapper">
            <div class="no-msg-icon">
              <svg-icon class="no-new-msg" icon-class="no-new-msg"></svg-icon>
            </div>
            <div class="no-msg-text">
              当前无告警
            </div>
          </div>
        </div>
      </div>
      <div class="more-message" v-if="showMore">
        <p>
          <span @click="goAlarm" class="more-text" :style="'cursor:' + (adaptive? 'pointer': 'not-allowed')">
            <i class="more-icon el-icon-d-arrow-right" :style="'color:' + (adaptive? '#18AFFF': 'var(--basic-font-color)')"></i><br/>
            <a
              style="color:#18AFFF;"
              v-if="adaptive"
            >
              更多
            </a>
            <span style="color: var(--basic-font-color)" v-else>更多</span>
          </span>
        </p>
      </div>
    </div>
    <hite-dialog title="留言" :visible.sync="dialogConfirmVisible" width="30%" @close="dialogConfirmVisible = false">
      <hite-form :model="confirmForm" :rules="confirmRules" label-position="right" label-width="80px" ref="confirmForm"
                 class="dialog-form leave-message-entry-form">
        <hite-form-item label="留言" prop="confirmInfo">
          <hite-input v-model="confirmForm.confirmInfo" placeholder="请输入" type="textarea" maxlength="1000"
                      :rows="4"></hite-input>
        </hite-form-item>
        <hite-form-item label="文件" prop="fileCode" style="margin-bottom: 3px;">
          <a class="upload-file" style="color:#46A0FC; line-height: 32px;" @click="uploadFile">点击上传</a>
          <form ref="fileform" style="display: none;">
            <input type="file" ref="fileInput" @change="fileChange"/>
          </form>
          <div class="file-list-container">
            <div class="file-list" v-if="confirmForm.fileCode != null && confirmForm.fileCode != ''">
              <i class="el-icon-document"></i>
              <hite-tooltip :content="confirmForm.fileName" effect="dark" placement="top">
                <span class="file-name">{{ confirmForm.fileName }}</span>
              </hite-tooltip>
              <i class="file-success iconfont">&#xe63a;</i>
              <i class="file-remove iconfont" @click="removeFile">&#xe62f;</i>
            </div>
          </div>
        </hite-form-item>
      </hite-form>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="dialogConfirmVisible = false">取消</hite-button>
        <hite-button @click="confirmAlarm">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog title="告警确认" :visible.sync="dialogEnsureVisible" width="600px" @close="closeEnsure">
      <hite-form :model="ensureForm" :rules="ensureRules" label-position="right" label-width="100px" ref="ensureForm"
        class="dialog-form leave-message-entry-form">
        <hite-form-item label="再次告警提醒" prop="delay" v-if="ensureForm.alarmType !== 'storm'">
          <hite-radio-group v-model="ensureForm.delayTime" :options="delayTimeOptions">
          </hite-radio-group>
        </hite-form-item>
        <hite-form-item label="确认信息" prop="confirmData.confirmInfo">
          <hite-input v-model="ensureForm.confirmData.confirmInfo" placeholder="请输入" type="textarea" maxlength="1000" :rows="4"></hite-input>
        </hite-form-item>
      </hite-form>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeEnsure">取消</hite-button>
        <hite-button @click="confirmEnsureAlarm">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-beeper v-if="isBeeper && this.settingData.frequency != -1" type="timer" :timeout="this.settingData.frequency"
                 @beep="repaintChart"></hite-beeper>
    <hite-beeper v-if="isBeeper" type="timer" :timeout="1" @beep="refreshDuration"></hite-beeper>
    1
    <hite-beeper type="websocket" topics="alarm_change" @beep="repaintChart"></hite-beeper>
  </div>
</template>
<script>
import widgetService from '@/api/home/widget/widgetService.js';
import alarmService from '@/api/monitor/alarmService.js'
import utils from '@/utils/utils.js'
import fileService from "@/api/file/fileService.js";
import turnPage from "@/app/home/components/turn-page/index.vue";

export default {
  name: 'timelineChart',
  components: {
    turnPage
  },
  props: {
    settingData: {
      type: Object
    }
  },
  data() {
    return {
      form: null,
      tempForm: null,
      isBeeper: false,
      urgencyCount: 0,
      seniorCount: 0,
      lurgencyCount: 0,
      generalCount: 0,
      hintCount: 0,
      normalCount: 0,
      currLevelArr: [],
      currTypeArr: [],
      dialogConfirmVisible: false,
      confirmForm: {
        alarmId: null,
        confirmInfo: "",
        fileCode: "",
        fileName: ""
      },
      confirmRules: {
        confirmInfo: [
          {required: true, message: '不能为空', trigger: 'blur'}
        ],
      },
      fileCategory: 'alarm',
      alarmType: this.settingData.alarmType.join(','),
      showMore: false,
      ensureForm: {
        alarmIds: [],
        delayTime: 0,
        alarmType: "",
        confirmData: {
          confirmInfo: "",
        }
      },
      ensureRules: {
        'confirmData.confirmInfo': [
          { required: true, message: '不能为空', trigger: 'blur' }
        ]
      },
      dialogEnsureVisible: false,
      delayTimeOptions: [{
        label: "不延迟",
        value: 0
      }, {
        label: "10分钟",
        value: 600
      }, {
        label: "30分钟",
        value: 1800
      }, {
        label: "1小时",
        value: 3600
      }, {
        label: "6小时",
        value: 21600
      }, {
        label: "12小时",
        value: 43200
      }],
    }
  },
  mounted() {
    this.init()
  },
  beforeDestroy() {
    this.form = null;
    this.tempForm = null;
  },
  computed: {
    adaptive() {
      if (this.$$dialogOpen) {
        return false
      }
      return true
    }
  },
  methods: {
    init() {
      this.repaintChart().then(() => {
        this.isBeeper = true
      })
    },
    repaintChart() {
      return widgetService.queryWidgetByName.call(this, 'alarm', {
        resourceClass: this.settingData.resourceClass != null && this.settingData.resourceClass.length > 0 ? this.settingData.resourceClass.join(',') : null,
        resourceId: this.settingData.resourceId != null && this.settingData.resourceId.length > 0 ? this.settingData.resourceId.join(',') : null,
        alarmLevel: this.currLevelArr && this.currLevelArr.length > 0 ? this.currLevelArr.join(',') : (this.settingData.showRecentRecoverInterval ? this.settingData.alarmLevel.join(',') + ',0' : this.settingData.alarmLevel.join(',')),
        alarmType: this.currTypeArr && this.currTypeArr.length > 0 ? this.currTypeArr.join(',') : this.alarmType,
        recentRecoverInterval: this.settingData.showRecentRecoverInterval ? -this.settingData.recentRecoverInterval : null,
        config: this.settingData,
      }).then(res => {
        if (res.status == 200) {
          this.form = res.data[0] ? res.data[0] : {alarmCount: [], alarmList: []}
          this.urgencyCount = 0
          this.seniorCount = 0
          this.lurgencyCount = 0
          this.generalCount = 0
          this.hintCount = 0
          this.normalCount = 0

          this.form.alarmCount.forEach(item => {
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
            } else if (item.alarmLevel == 0) {
              this.normalCount += item.count
            }
          })
          this.tempForm = this.form.alarmList && this.form.alarmList.length > 0 ? this.form.alarmList.slice(0, 99) : []
          if (this.tempForm && this.tempForm.length > 0) {
            this.tempForm.forEach(item => {
              this.$set(item, 'duration', this.__formatDuration(item.alarmTime, item.recoverTime))
            })
          }
          this.showMore = this.form.alarmList && this.form.alarmList.length > 99
          this.checkFirstToday()
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message)
        }
      })
    },
    filterAlarm(level) {
      if (this.currLevelArr.includes(level)) { //取消选中
        this.currLevelArr.splice(this.currLevelArr.indexOf(level), 1)
      } else { // 选中
        this.currLevelArr.push(level)
      }
      this.repaintChart()
    },
    filterType(type) {
      if (this.currTypeArr.includes(type)) { //取消选中
        this.currTypeArr.splice(this.currTypeArr.indexOf(type), 1)
      } else { // 选中
        this.currTypeArr.push(type)
      }
      this.repaintChart()
    },
    checkFirstToday() {
      let today = false
      let yesterday = false
      this.tempForm && this.tempForm.forEach(tf => {
        if (!today && this.isToday(tf.createdTime) === 0) {
          this.$set(tf, 'isFirstToday', true)
          this.$set(tf, 'isFirstYesterday', false)
          today = true
        } else if (!yesterday && this.isToday(tf.createdTime) === -1) {
          this.$set(tf, 'isFirstYesterday', true)
          this.$set(tf, 'isFirstToday', false)
          yesterday = true
        } else {
          this.$set(tf, 'isFirstToday', false)
          this.$set(tf, 'isFirstYesterday', false)
        }
      })
    },
    getConfirmStatusColor(status) {
      if (status == "2") {
        return ""
      } else {
        return "#339F28"
      }
    },
    popConfirmAlarm(item) {
      this.confirmForm.alarmId = item.id
      this.confirmForm.confirmInfo = ""
      this.confirmForm.fileCode = ""
      this.confirmForm.fileName = ""
      this.dialogConfirmVisible = true
    },
    confirmAlarm() {
      this.$emit('isBusy', true)
      this.$refs.confirmForm.validate(async (valid) => {
        if (valid) {
          if (this.confirmForm.fileCode) {
            await fileService.confirmUpload(this.confirmForm.fileCode)
          }
          alarmService.confirmAlarm(this.confirmForm).then(res => {
            if (res.status === 200) {
              this.$message({
                message: '留言成功',
                type: 'success',
              });
              this.dialogConfirmVisible = false
            } else {
              // this.$message.error(res.message);
              this.$errorTip(res.message)
            }
            this.$emit('isBusy', false)
          })
        } else {
          this.$emit('isBusy', false)
          return false
        }
      })
    },
    closeEnsure() {
      this.dialogEnsureVisible = false
      this.ensureForm.alarmIds = []
      this.ensureForm.delayTime = 0
      this.ensureForm.alarmType = ""
      this.ensureForm.confirmData.confirmInfo = ""
    },
    ensureAlarm(item) {
      this.ensureForm.alarmIds = [item.id]
      this.ensureForm.alarmType = item.alarmType
      this.dialogEnsureVisible = true
    },
    confirmEnsureAlarm() {
      this.$refs.ensureForm.validate(valid => {
        if(valid) {
          const params = JSON.parse(JSON.stringify(this.ensureForm))
          if(this.ensureForm.alarmType === 'storm') {
            Reflect.deleteProperty(params, 'delayTime')
          } else {
            params.delayTime = params.delayTime <= 0? null: params.delayTime
          }
          const delayLabel = this.delayTimeOptions.find(item => item.value === this.ensureForm.delayTime).label
          params.confirmData.confirmInfo += '[告警延迟' + delayLabel + ']'
          alarmService.ensureDelayAlarm(params).then(res => {
            if (res.status === 200) {
              this.$message({
                message: '确认成功',
                type: 'success',
              });
              this.closeEnsure()
            } else {
              this.$errorTip(res.message)
            }
          })
        } else {
          return false
        }
      })
    },
    getLevelStatusColor(level) {
      if (level == "1") {
        return "hint"
      } else if (level == "2") {
        return "general"
      } else if (level == "3") {
        return "lurgency"
      } else if (level == "4") {
        return "senior"
      } else if (level == "5") {
        return "urgency"
      } else {
        return "normal"
      }
    },
    getLevelStatusOuterBorder(level) {
      if (level == "1") {
        return "hint-bd"
      } else if (level == "2") {
        return "general-bd"
      } else if (level == "3") {
        return "lurgency-bd"
      } else if (level == "4") {
        return "senior-bd"
      } else if (level == "5") {
        return "urgency-bd"
      } else {
        return "normal-bd"
      }
    },
    formatterTime(time, formatter) {
      if (!time) {
        return ''
      }
      if (formatter != null && formatter != '') {
        return utils.timestampToString(time, formatter)
      }
      return utils.timestampToString(time, 'YYYY-MM-dd HH:mm:ss')
    },
    refreshDuration() {
      if (this.tempForm && this.tempForm.length > 0) {
        this.tempForm.forEach(item => {
          item.duration = this.__formatDuration(item.alarmTime, item.recoverTime)
        })
      }
    },
    uploadFile() {
      this.$refs.fileInput.click()
    },
    fileChange(e) {
      const file = e.target.files[0]
      if (file) {
        const mb = file.size / (1024 * 1024)
        if (mb > 5) {
          this.$message({
            message: '文件不能超过5M，请重新上传！',
            type: 'warning'
          });
          return
        }
        this.$emit('isBusy', true)
        const formData = new FormData()
        formData.append('file', file)
        fileService.upload(formData, this.fileCategory).then(res => {
          if (res.status == 200) {
            this.confirmForm.fileCode = res.data
            const pos = this.$refs.fileInput.value.lastIndexOf("\\")
            this.confirmForm.fileName = this.$refs.fileInput.value.substring(pos + 1)
          } else {
            // this.$message.error(res.message);
            this.$errorTip(res.message)
          }
          this.$emit('isBusy', false)
        })
      }
    },
    removeFile() {
      this.$refs.fileInput.value = ""
      this.confirmForm.fileCode = ""
      this.confirmForm.fileName = ""
    },
    goAlarmDetail(item) {
      this.$toPage({name: 'alarmDetail', params: {id: item.id}})
    },
    goRuleDetail(item) {
      if (item.alarmType == 'trap') {
        this.$toPage({name: 'trapSettingDetail', params: {id: item.detectorId}})
      } else if (item.alarmType == 'syslog') {
        this.$toPage({name: 'syslogSettingDetail', params: {id: item.detectorId}})
      } else {
        this.$toPage({
            name: 'alarmRuleDetail',
            query: {
              resourceClass: item.resourceClass
            },
            params: {id: item.detectorId}
          }
        )
      }
    },
    isToday(time) {
      const currentDate = new Date();
      const currentYear = currentDate.getFullYear();
      const currentMonth = currentDate.getMonth() + 1;
      const currentDay = currentDate.getDate();
      const yesterdayDate = new Date(currentDate.getTime() - 86400000)
      const yesterdayYear = yesterdayDate.getFullYear();
      const yesterdayMonth = yesterdayDate.getMonth() + 1; // 注意月份是从 0 开始计算的，所以要加 1
      const yesterdayDay = yesterdayDate.getDate();
      const targetDate = new Date(time);
      const targetYear = targetDate.getFullYear();
      const targetMonth = targetDate.getMonth() + 1;
      const targetDay = targetDate.getDate();
      if (currentYear === targetYear && currentMonth === targetMonth && currentDay === targetDay) { // 今天
        return 0
      } else if (yesterdayYear === targetYear && yesterdayMonth === targetMonth && yesterdayDay === targetDay) {
        return -1
      } else {
        return -2
      }
    },
    goAlarm() {
      let alarmLevel = ''
      let hasRecentRecover = false
      if (this.currLevelArr && this.currLevelArr.length > 0) {
        alarmLevel = this.currLevelArr.filter(l => l != 0).join(',')
        hasRecentRecover = this.currLevelArr.includes(0)
      } else { // 勾选过等级
        alarmLevel = this.settingData.alarmLevel.join(',')
        hasRecentRecover = this.settingData.showRecentRecoverInterval ? true : false
      }
      const queryParams = {
        source: 'timeline',
        resourceClass: this.settingData.resourceClass != null && this.settingData.resourceClass.length > 0 ? this.settingData.resourceClass.join(',') : null,
        alarmType: this.currTypeArr && this.currTypeArr.length > 0 ? this.currTypeArr.join(',') : this.alarmType,
      }
      if (hasRecentRecover) {
        queryParams.recentRecoverInterval = this.settingData.recentRecoverInterval
        // queryParams.recentRecoverAlarmLevel = this.settingData.alarmLevel.join(',')
      }
      if (alarmLevel) {
        queryParams.alarmLevel = alarmLevel
      }

      this.$toPage({
        name: 'alarmHistoryPage',
        params: {
          resourceId: this.settingData.resourceId != null && this.settingData.resourceId.length > 0 ? this.settingData.resourceId.join(',') : -1,
          detectorId: -1,
        },
        query: queryParams,
      })
    }
  },
}
</script>

<style lang="scss" scoped>
.timelineChart-container {
  width: 100%;
  height: 100%;
  margin: 0 auto;
  overflow-x: auto;
  overflow-y: hidden;
  background: var(--dashboard-chart-bg);

  .chart-wrapper {
    height: 100%;
    min-width: 480px;
    display: flex;
    flex-direction: column;

    .chart-head {
      padding: 5px 12px 6px 14px;
      height: 92px;
      background: var(--alarm-chart-head-bg);
      display: flex;
      align-items: center;

      .alarm-level {
        // width: 1 / 6 * 100% ;
        flex: 1;
        min-width: 66px;
        padding-top: 5px;
        margin-left: 2px;
        margin-right: 2px;
        text-align: center;
        cursor: pointer;
        // position: relative;
        .level-check {
          position: absolute;
          bottom: 0;
          right: 2px;
          font-size: 14px;
          color: #39ADFF;
          opacity: 0;
        }

        &.active {
          background: rgba(57, 173, 255, 0.1);

          .level-check {
            opacity: 1;
          }
        }

        .alarm-level-count {
          margin: 0 auto;
          width: 66px;
          position: relative;

          .more {
            line-height: 10px;
            font-size: 8px;
            color: var(--basic-font-color);
            position: absolute;
            top: 4px;
            right: 4px;
            z-index: 99;

            &.normal {
              color: #52BC47;
            }

          }
        }

        .alarm-level-label {
          height: 22px;
          font-size: 14px;
          font-weight: 400;
          color: var(--basic-font-color);
          line-height: 22px;
          margin-top: 2px;
          display: inline-block;
          position: relative;
          padding-left: 18px;
          padding-right: 18px;
          max-width: 100%;

          span {
            display: inline-block;
            width: 100%;
            overflow: hidden;
            white-space: nowrap;
            text-overflow: ellipsis;
          }
        }
      }
    }

    .alarm-type-wrapper {
      height: 41px;
      line-height: 40px;
      padding-left: 14px;
      padding-right: 14px;
      background: var(--alarm-chart-head-bg);
      border-top: 1px solid var(--alarm-alarm-type-wrapper-top-border-color);
      border-bottom: 1px solid var(--alarm-alarm-type-wrapper-top-border-color);
      display: flex;

      .alarm-type-title {
        display: inline-block;
        white-space: nowrap;
        font-size: 14px;
        font-weight: 400;
        line-height: 40px;
        color: var(--basic-font-color);
      }

      .alarm-types {
        flex: 1;
        display: flex;
        justify-content: flex-start;
        align-items: center;

        .alarm-type-label {
          position: relative;
          // padding-left: 16px;
          height: 24px;
          line-height: 24px;
          padding-right: 18px;
          margin-left: 2px;
          margin-right: 2px;
          cursor: pointer;

          .type-name {
            display: inline-block;
            font-size: 14px;
            color: var(--basic-font-color);
            width: 100%;
            height: 100%;
            overflow: hidden;
            white-space: nowrap;
            text-overflow: ellipsis;
          }

          .level-check {
            font-size: 12px;
            font-weight: 400;
            line-height: 24px;
            color: var(--basic-font-color);
            position: absolute;
            bottom: 0;
            right: 3px;
            color: #39ADFF;
            opacity: 0;
          }

          &.active {
            background: rgb(57, 173, 255, 0.2);

            .level-check {
              opacity: 1;
            }
          }
        }
      }
    }

    .chart-body {
      flex: 1;
      overflow-y: auto;
      overflow-x: hidden;
      padding-left: 16px;
      padding-right: 16px;
      margin-top: 6px;
      margin-bottom: 3px;

      .alarm-item-wrapper {
        // min-width: 470px;
      }

      .alarm-item {
        display: flex;

        align-items: stretch;

        .alarm-item-line {
          position: relative;
          width: 22px;
          margin-right: 8px;

          .alarm-item-line-ball-outer {
            width: 22px;
            height: 22px;
            background: var(--dashboard-chart-bg);
            border-radius: 50%;
            position: absolute;
            top: 3px;
            left: 0;
            z-index: 1;

            &.urgency-bd {
              border: 2px solid rgba(247, 64, 64, 0.2);
            }

            &.senior-bd {
              border: 2px solid rgba(174, 47, 233, 0.2)
            }

            &.lurgency-bd {
              border: 2px solid rgba(248, 131, 63, 0.2)
            }

            &.general-bd {
              border: 2px solid rgba(242, 236, 64, 0.2)
            }

            &.hint-bd {
              border: 2px solid rgba(69, 177, 255, 0.2);
            }

            &.normal-bd {
              border: 2px solid rgba(82, 188, 71, 0.2);
            }

            &.below-ball {
              top: 25px;
            }
          }

          .alarm-item-line-ball {
            position: absolute;
            top: 1px;
            left: 1px;
            width: 16px;
            height: 16px;
            padding: 0;
            border-radius: 50%;
            font-size: 12px;
            line-height: 14px;
            text-align: center;
            color: #FFFFFF;

            &.normal {
              background: #52BC47;
            }
          }

          &::after {
            position: absolute;
            content: '';
            width: 2px;
            background: var(--alarm-alarm-item-line-after-bg);
            top: 0;
            bottom: 0;
            left: 50%;
            transform: translateX(-50%);
            z-index: 0;
          }
        }

        .alarm-item-body {
          flex: 1;
          overflow: hidden;
          padding-bottom: 13px;
          padding-top: 2px;

          .head-top {
            display: inline-block;
            height: 22px;
            font-size: 14px;
            font-weight: 400;
            color: var(--basic-font-color);
            line-height: 22px;
          }

          .alarm-item-body-head {
            display: flex;
            justify-content: space-between;
            align-items: center;
            height: 22px;
            margin-bottom: 8px;

            .head-left {
              height: 100%;
              font-size: 14px;
              font-weight: 400;
              color: var(--basic-font-color);
              line-height: 22px;
            }

            .head-center {
              font-size: 14px;
              font-weight: 400;
              color: var(--basic-font-color);
              line-height: 22px;
              display: flex;
              flex: 1;
              overflow: hidden;
              margin-left: 16px;

              .head-center-title {
                white-space: nowrap;
                font-weight: 600;
              }

              .head-center-text-router {
                flex: 1;
                padding-right: 5px;
                overflow: hidden;
                white-space: nowrap;
                text-overflow: ellipsis;
                color: #39ADFF;
                cursor: pointer;
              }

              .head-center-text {
                flex: 1;
                padding-right: 5px;
                overflow: hidden;
                white-space: nowrap;
                text-overflow: ellipsis;
              }
            }

            .head-right {
              height: 100%;
              display: flex;
              align-items: center;

              .head-right-item {
                height: 100%;
                font-size: 14px;
                font-weight: 400;
                color: var(--basic-font-color);
                line-height: 22px;
                position: relative;
                padding-left: 8px;
                padding-right: 8px;

                .icon-item {
                  height: 100%;
                  line-height: 22px;
                  font-size: 16px;
                  color: #39ADFF;
                  cursor: pointer;

                  &.icon-item-disabled {
                    color: #C0C4CC;
                    opacity: 0.6;
                    cursor: default;
                  }
                }

                &:nth-child(n + 2) {
                  &::before {
                    position: absolute;
                    content: '';
                    width: 1px;
                    height: 14px;
                    background: #C3C3C3;
                    left: 0;
                    top: 50%;
                    transform: translateY(-50%);
                  }
                }

                &:last-of-type {
                  padding-right: 0;
                }
              }
            }
          }

          .alarm-item-body-content {
            padding: 4px 8px;
            background: var(--alarm-alarm-item-body-content-bg);

            .content-row {
              display: flex;
              align-items: flex-start;
              flex-wrap: wrap;
            }

            .content-item {
              font-size: 14px;
              font-weight: 400;
              color: var(--basic-font-color);
              line-height: 30px;
              display: flex;
              width: 220px;

              .content-item-title {
                white-space: nowrap;
                font-weight: 600;
              }

              .content-item-text {
                flex: 1;
                padding-right: 5px;
                overflow: hidden;
                white-space: nowrap;
                text-overflow: ellipsis;
              }

              .content-item-text-rows {
                flex: 1;
                padding-right: 5px;
                white-space: normal;
                word-break: break-all;
              }

              .content-item-label {
                color: #39ADFF;
                cursor: pointer;
              }

              &.content-item-auto {
                flex: 1;
                // overflow: hidden;
              }
            }
          }
        }
      }

      .no-message {
        height: 100%;

        .no-msg-wrapper {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
        }

        .no-new-msg {
          width: 64px;
          height: 64px;
        }

        .no-msg-text {
          height: 26px;
          line-height: 26px;
          font-size: 14px;
          font-weight: 400;
          color: var(--basic-font-color);
        }
      }
    }

    .more-message {
      p {
        text-align: center;

        .more-text {
          display: inline-block;
          padding: 5px;
          font-size: 14px;
          font-weight: 400;
          text-align: center;

          .more-icon {
            // color: #18AFFF;
            margin-bottom: 4px;
            transform: rotate(90deg);
          }
        }
      }
    }
  }
}

.leave-message-entry-form {
  ::v-deep {
    .el-form-item__content {
      display: flex;
      .upload-file {
        white-space: nowrap;
      }
    }
  }
  .file-list-container {
    flex: 1;
    overflow: hidden;
    margin-left: 20px;
    .file-list {
      max-width: 100%;
      display: inline-flex;
      float: right;
      height: 32px;
      line-height: 32px;
      .el-icon-document {
        line-height: 32px;
      }
      .file-name {
        flex: 1;
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
      }
      .file-success,
      .file-remove {
        font-size: 12px;
      }
      .file-success {
        display: inline-block;
        color: #52bc47;
      }
      .file-remove {
        display: none;
        color: #606266;
        cursor: pointer;
      }
      &:hover {
        .file-success {
          display: none;
        }
        .file-remove {
          display: inline-block;
        }
      }
    }
  }
}
</style>
