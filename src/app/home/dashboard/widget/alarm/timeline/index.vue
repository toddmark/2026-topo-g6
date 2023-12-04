<template>
  <div class="timelineChart-container">
    <div class="chart-wrapper">
      <div class="chart-head">
        <div class="alarm-level" :class="{active: currLevel === 5}" @click="filterAlarm(5)">
          <div class="alarm-level-count">
            <turn-page :left-num="urgencyCountTip < 10? 0: Math.floor(urgencyCountTip / 10)" :right-num="urgencyCountTip % 10" color="#F84040"/>
            <i class="iconfont more" style="color: #F84040;" v-if="urgencyCount > 99">&#xe623;</i>
          </div>
          <div class="alarm-level-label">
            <el-tooltip effect="dark" content="紧急" placement="top-start">
              <span>紧急</span>
            </el-tooltip>
            <i class="level-check iconfont">&#xe63a;</i>
          </div>
        </div>
        <div class="alarm-level" :class="{active: currLevel === 4}" @click="filterAlarm(4)">
          <div class="alarm-level-count">
            <turn-page :left-num="seniorCountTip < 10? 0: Math.floor(seniorCountTip / 10)" :right-num="seniorCountTip % 10" color="#AC2DE9"/>
            <i class="iconfont more" style="color: #AC2DE9;" v-if="seniorCount > 99">&#xe623;</i>
          </div>
          <div class="alarm-level-label">
            <el-tooltip effect="dark" content="高级" placement="top-start">
              <span>高级</span>
            </el-tooltip>
            <i class="level-check iconfont">&#xe63a;</i>
          </div>
        </div>
        <div class="alarm-level" :class="{active: currLevel === 3}" @click="filterAlarm(3)">
          <div class="alarm-level-count">
            <turn-page :left-num="lurgencyCountTip < 10? 0: Math.floor(lurgencyCountTip / 10)" :right-num="lurgencyCountTip % 10" color="#F88240"/>
            <i class="iconfont more" style="color: #F88240;" v-if="lurgencyCount > 99">&#xe623;</i>
          </div>
          <div class="alarm-level-label">
            <el-tooltip effect="dark" content="普通" placement="top-start">
              <span>普通</span>
            </el-tooltip>
            <i class="level-check iconfont">&#xe63a;</i>
          </div>
        </div>
        <div class="alarm-level" :class="{active: currLevel === 2}" @click="filterAlarm(2)">
          <div class="alarm-level-count">
            <turn-page :left-num="generalCountTip < 10? 0: Math.floor(generalCountTip / 10)" :right-num="generalCountTip % 10" color="#F2EB40"/>
            <i class="iconfont more" style="color: #F2EB40;" v-if="generalCount > 99">&#xe623;</i>
          </div>
          <div class="alarm-level-label">
            <el-tooltip effect="dark" content="警告" placement="top-start">
              <span>警告</span>
            </el-tooltip>
            <i class="level-check iconfont">&#xe63a;</i>
          </div>
        </div>
        <div class="alarm-level" :class="{active: currLevel === 1}" @click="filterAlarm(1)">
          <div class="alarm-level-count">
            <turn-page :left-num="hintCountTip < 10? 0: Math.floor(hintCountTip / 10)" :right-num="hintCountTip % 10" color="#44B2FF"/>
            <i class="iconfont more" style="color: #44B2FF;" v-if="hintCount > 99">&#xe623;</i>
          </div>
          <div class="alarm-level-label">
            <el-tooltip effect="dark" content="提示" placement="top-start">
              <span>提示</span>
            </el-tooltip>
            <i class="level-check iconfont">&#xe63a;</i>
          </div>
        </div>
        <div class="alarm-level" :class="{active: currLevel === -1}" @click="filterAlarm(-1)">
          <div class="alarm-level-count">
            <turn-page :left-num="normalCountTip < 10? 0: Math.floor(normalCountTip / 10)" :right-num="normalCountTip % 10" color="#52BC47"/>
            <i class="iconfont more" style="color: #52BC47;" v-if="normalCount > 99">&#xe623;</i>
          </div>
          <div class="alarm-level-label">
            <el-tooltip effect="dark" content="近2h恢复" placement="top-start">
              <span>近2h恢复</span>
            </el-tooltip>
            <i class="level-check iconfont">&#xe63a;</i>
          </div>
        </div>
      </div>
      <div class="chart-body">
        <template v-if="form && form.length > 0">
          <div class="alarm-item-wrapper">
            <div class="alarm-item" v-for="item in tempForm" :key="item.id">
              <div class="alarm-item-line">
                <div class="alarm-item-line-ball-outer" :class="[getLevelStatusOuterBorder(item.alarmLevel), { 'below-ball': (item.isFirstToday || item.isFirstYesterday) }]">
                  <div :class="['alarm-item-line-ball', getLevelStatusColor(item.alarmLevel) ]">!</div>
                </div>
              </div>
              <div class="alarm-item-body">
                <span class="head-top" v-if="item.isFirstToday">今天</span>
                <span class="head-top" v-else-if="item.isFirstYesterday">昨日</span>
                <div class="alarm-item-body-head">
                  <div class="head-left">
                    {{ (isToday(item.createdTime) === 0 || isToday(item.createdTime) === -1)? formatterTime(item.createdTime, 'HH:mm:ss'): formatterTime(item.createdTime) }}
                  </div>
                  <div class="head-right">
                    <div class="head-right-item">
                      <el-tooltip effect="dark" :hide-after="2000" placement="top" content="确认" :enterable="false">
                        <i class="icon-item iconfont" @click="popConfirmAlarm(item)">&#xe631;</i>
                      </el-tooltip>
                      <el-tooltip effect="dark" :hide-after="2000" placement="top" content="恢复" :enterable="false">
                        <i class="icon-item icon-item-disabled iconfont" v-if="item.alarmStatus === 'RECOVER'">&#xe630;</i>
                        <i class="icon-item iconfont" @click="recoverAlarm(item)" v-else>&#xe630;</i>
                      </el-tooltip>
                    </div>
                  </div>
                </div>
                <div class="alarm-item-body-content">
                  <el-row>
                    <el-col :span="8">
                      <div class="content-item">
                        <span class="content-item-title">
                          告警名称：
                        </span>
                        <el-tooltip effect="dark" :content="item.alarmLabel" :disabled="item.alarmLabel == null || item.alarmLabel == ''" placement="top-start">
                          <span class="content-item-text content-item-label" @click="goAlarmDetail(item)">
                            {{ item.alarmLabel }}
                          </span>
                        </el-tooltip>
                      </div>
                    </el-col>
                    <el-col :span="8">
                      <div class="content-item">
                        <span class="content-item-title">
                          持续时长：
                        </span>
                        <el-tooltip effect="dark" :content="item.duration" :disabled="item.duration == null || item.duration == ''" placement="top-start">
                          <span class="content-item-text">
                            {{ item.duration }}
                          </span>
                        </el-tooltip>
                      </div>
                    </el-col>
                    <el-col :span="8">
                      <div class="content-item">
                        <span class="content-item-title">
                          确认状态：
                        </span>
                        <el-tooltip effect="dark" :content="item.confirmStatus == '1'?'已确认': '未确认'" placement="top-start">
                          <span class="content-item-text">
                            <hite-enum
                              :style="'color: ' + getConfirmStatusColor(item.confirmStatus)"
                              :value="item.confirmStatus"
                              enum="alarm_confirm_status"
                            ></hite-enum>
                          </span>
                        </el-tooltip>
                      </div>
                    </el-col>
                  </el-row>
                  <el-row>
                    <el-col :span="8">
                      <div class="content-item">
                        <span class="content-item-title">
                          告警规则：
                        </span>
                        <el-tooltip effect="dark" :content="item.detectorLabel" :disabled="item.detectorLabel == null || item.detectorLabel == ''" placement="top-start">
                          <span class="content-item-text content-item-label" @click="goAlarmRuleDetail(item)">
                            {{ item.detectorLabel }}
                          </span>
                        </el-tooltip>
                      </div>
                    </el-col>
                    <el-col :span="8">
                      <div class="content-item">
                        <span class="content-item-title">
                          监控模版：
                        </span>
                        <el-tooltip effect="dark" :content="item.templateLabel" :disabled="item.templateLabel == null || item.templateLabel == ''" placement="top-start">
                          <span class="content-item-text">
                            {{ item.templateLabel }}
                          </span>
                        </el-tooltip>
                      </div>
                    </el-col>
                    <el-col :span="8">
                      <div class="content-item">
                        <span class="content-item-title">
                          告警类型：
                        </span>
                        <el-tooltip effect="dark" :content="item.alarmType == 'perf'?'性能告警': 'Trap告警'" placement="top-start">
                          <span class="content-item-text">
                            <hite-enum
                              :value="item.alarmType"
                              enum="monitor_detector_type"
                            ></hite-enum>
                          </span>
                        </el-tooltip>
                      </div>
                    </el-col>
                  </el-row>
                  <el-row v-if="item.alarmStatus === 'RECOVER'">
                    <el-col :span="8">
                      <div class="content-item">
                        <span class="content-item-title">
                          恢复时间：
                        </span>
                        <el-tooltip effect="dark" :content="formatterTime(item.recoverTime)" :disabled="item.recoverTime == null || item.recoverTime == ''" placement="top-start">
                          <span class="content-item-text">
                            {{ formatterTime(item.recoverTime) }}
                          </span>
                        </el-tooltip>
                      </div>
                    </el-col>
                    <el-col :span="8">
                      <div class="content-item">
                        <span class="content-item-title">
                          恢复原因：
                        </span>
                        <el-tooltip effect="dark" :content="item.recoverReason == 'AUTO_RECOVER'?'自动恢复': item.recoverReason == 'ARTIFICIAL_RECOVER'? '人工恢复': item.recoverReason == 'DETECTOR_UPDATE'? '规则更新':item.recoverReason == 'DETECTOR_DELETED'? '规则删除': item.recoverReason == 'RESOURCE_STOP'? '资源停用':item.recoverReason == 'TEMPLATE_UPDATE'?'模版变更': '资源删除'" placement="top-start">
                          <span class="content-item-text">
                            <hite-enum
                              :value="item.recoverReason"
                              enum="alarm_recover_reason"
                            ></hite-enum>
                          </span>
                        </el-tooltip>
                      </div>
                    </el-col>
                  </el-row>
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
    </div>
    <hite-dialog title="确认告警" :visible.sync="dialogConfirmVisible" width="30%">
      <hite-form :model="confirmForm" :rules="confirmRules" label-position="right" label-width="80px" ref="confirmForm"
        class="dialog-form">
        <hite-form-item label="附件" prop="fileCode" style="margin-bottom: 3px;">
          <a style="color:#46A0FC; line-height: 32px;" @click="uploadFile">点击</a><span style="line-height: 32px;">上传附件</span>
          <form ref="fileform" style="display: none;">
            <input type="file" ref="fileInput" @change="fileChange" />
          </form>
          <div class="file-list" v-if="confirmForm.fileCode != null && confirmForm.fileCode != ''">
            <i class="el-icon-document"></i>
            <span>{{ confirmForm.fileName }}</span>
            <i class="file-success iconfont">&#xe63a;</i>
            <i class="file-remove iconfont" @click="removeFile">&#xe62f;</i>
          </div>
        </hite-form-item>
        <hite-form-item label="确认信息" prop="confirmInfo">
          <hite-input v-model="confirmForm.confirmInfo" placeholder="请输入" type="textarea" maxlength="1000" :rows="4"></hite-input>
        </hite-form-item>
      </hite-form>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="dialogConfirmVisible = false">取消</hite-button>
        <hite-button type="primary" @click="confirmAlarm">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-beeper v-if="isBeeper && this.settingData.frequency != -1" type="timer" :timeout="this.settingData.frequency" @beep="repaitChart"></hite-beeper>
    <hite-beeper v-if="isBeeper" type="timer" :timeout="1" @beep="refreshDuration"></hite-beeper>1
    <hite-beeper type="websocket" topics="alarm_change" @beep="repaitChart"></hite-beeper>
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
        currLevel: null,
        dialogConfirmVisible: false,
        confirmForm: {
          alarmId: null,
          confirmInfo: "",
          fileCode: "",
          fileName: ""
        },
        confirmRules: {
          confirmInfo: [
            { required: true, message: '请输入确认信息', trigger: 'blur' }
          ],
        },
        fileCategory: 'alarm',
        leftNum: 2,
        rightNum: 0
      }
    },
    mounted() {
      this.init()
      setInterval(() => {
        if(this.rightNum <= 8) {
          this.rightNum++
        }
      }, 2000) 
    },
    computed: {
      urgencyCountTip() {
        return this.urgencyCount < 99? this.urgencyCount: 99
      },
      seniorCountTip() {
        return this.seniorCount < 99? this.seniorCount: 99
      },
      lurgencyCountTip() {
        return this.lurgencyCount < 99? this.lurgencyCount: 99
      },
      generalCountTip() {
        return this.generalCount < 99? this.generalCount: 99
      },
      hintCountTip() {
        return this.hintCount < 99? this.hintCount: 99
      },
      normalCountTip() {
        return this.normalCount < 99? this.normalCount: 99
      },
    },
    methods: {
      init() {
        this.$nextTick(() => {
          widgetService.queryWidgetByName('alarm', {
            resourceClass: this.settingData.resourceClass && this.settingData.resourceClass.length > 0? this.settingData.resourceClass.join(','): null,
            // resourceId: this.settingData.resourceId,
            resourceId: null,
            config: this.settingData,
          }).then(res => {
            if(res.status == 200) {
              this.form = res.data
              this.urgencyCount = 0
              this.seniorCount = 0
              this.lurgencyCount = 0
              this.generalCount = 0
              this.hintCount = 0
              this.normalCount = 0
              
              this.form.forEach(item => {
                this.$set(item, 'duration', this.__formatDuration(item.createdTime, item.recoverTime))
                if(item.alarmStatus === 'ALARM') {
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
                } else {
                  this.normalCount++
                }
              })
              this.tempForm = this.form
              this.checkFirstToday()
              this.isBeeper = true
            } else {
              this.$message.error(res.message);
            }
          })
        })
      },
      repaitChart() {
        widgetService.queryWidgetByName('alarm', {
          resourceClass: this.settingData.resourceClass && this.settingData.resourceClass.length > 0? this.settingData.resourceClass.join(','): null,
          // resourceId: this.settingData.resourceId,
          resourceId: null,
          config: this.settingData,
        }).then(res => {
          if(res.status == 200) {
            this.form = res.data
            this.urgencyCount = 0
            this.seniorCount = 0
            this.lurgencyCount = 0
            this.generalCount = 0
            this.hintCount = 0
            this.normalCount = 0
            this.form.forEach(item => {
              this.$set(item, 'duration', this.__formatDuration(item.createdTime, item.recoverTime))
              if(item.alarmStatus === 'ALARM') {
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
              } else {
                this.normalCount++
              }
            })
            if(this.currLevel != null && this.currLevel != 'all' && this.currLevel != -1) {
              const list = []
              this.form.forEach(item => {
                if(item.alarmLevel === this.currLevel && item.alarmStatus === 'ALARM') {
                  list.push(item)
                }
              })
              this.tempForm = list
            } else if(this.currLevel === -1) {
              const list = []
              this.form.forEach(item => {
                if(item.alarmStatus === 'RECOVER') {
                  list.push(item)
                }
              })
              this.tempForm = list
            } else if(this.currLevel === 'all') {
              const list = []
              this.form.forEach(item => {
                if(item.alarmStatus === 'ALARM') {
                  list.push(item)
                }
              })
              this.tempForm = list
            } else {
              this.tempForm = this.form
            }
            this.checkFirstToday()
          } else {
            this.$message.error(res.message);
          }
        })
      },
      filterAlarm(level) {
        if(this.currLevel === level) { //取消选中
          this.currLevel = null
        } else { // 选中
          this.currLevel = level
        }
        if(this.currLevel != null && this.currLevel != 'all' && this.currLevel != -1) {
          const list = []
          this.form.forEach(item => {
            if(item.alarmLevel === this.currLevel && item.alarmStatus === 'ALARM') {
              list.push(item)
            }
          })
          this.tempForm = list
        } else if(this.currLevel === -1) {
          const list = []
          this.form.forEach(item => {
            if(item.alarmStatus === 'RECOVER') {
              list.push(item)
            }
          })
          this.tempForm = list
        } else if(this.currLevel === 'all') {
          const list = []
          this.form.forEach(item => {
            if(item.alarmStatus === 'ALARM') {
              list.push(item)
            }
          })
          this.tempForm = list
        } else {
          this.tempForm = this.form
        }
        this.checkFirstToday()
      },
      checkFirstToday() {
        let today = false
        let yesterday = false
        this.tempForm && this.tempForm.forEach(tf => {
          if(!today && this.isToday(tf.createdTime) === 0) {
            this.$set(tf, 'isFirstToday', true)
            this.$set(tf, 'isFirstYesterday', false)
            today = true
          } else if(!yesterday && this.isToday(tf.createdTime) === -1) {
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
        this.$refs.confirmForm.validate(async (valid) => {
          if (valid) {
            if(this.confirmForm.fileCode) {
              await fileService.confirmUpload(this.confirmForm.fileCode)
            }
            alarmService.confirmAlarm(this.confirmForm).then(res => {
              if(res.status === 200) {
                this.$message({
                  message: '确认成功',
                  type: 'success',
                });
                this.dialogConfirmVisible = false
              } else {
                this.$message.error(res.message);
              } 
            })
          } else {
            return false
          }
        })
      },
      recoverAlarm(item) {
        this.doRecoverAlarm(item.id)
      },
      doRecoverAlarm(ids) {
        this.$confirm('确认恢复吗?', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          alarmService.recoverAlarm(ids).then(res => {
            if(res.status === 200) {
              this.$message({
                message: '恢复成功',
                type: 'success',
              });
            } else {
              this.$message.error(res.message);
            } 
          })
        }).catch(() => {
          this.$message({
            type: 'info',
            message: '已取消操作'
          })        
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
        }
      },
      formatterTime(time, formatter) {
        if(!time) {
          return ''
        }
        if(formatter != null && formatter != '') {
          return utils.timestampToString(time, formatter)
        }
        return utils.timestampToString(time, 'YYYY-MM-dd HH:mm:ss')
      },
      alarmDuration(time1, time2) {
        let now = Math.floor((time1 - time2) / 1000);
        let h = 0;
        let m = 0;
        let s = 0;
        let d = 0;
        if (now < 60) {
          s = now
          return (s + "秒")
        } else if (now >= 60 && now < 3600) {
          m = Math.floor(now / 60)
          s = now % 60
          return (m + "分" + s + "秒")
        } else if (now >= 3600 && now < 86400) {
          h = Math.floor(now / 3600)
          m = Math.floor((now % 3600) / 60)
          s = now % 60
          return (h + "时" + m + "分" + s + "秒")
        } else {
          d = Math.floor(now / 86400)
          h = Math.floor((now % 86400) / 3600)
          m = Math.floor((now % 3600) / 60)
          s = now % 60
          return (d + "天" + h + "时" + m + "分" + s + "秒")
        }
      },
      refreshDuration() {
        if(this.form && this.form.length > 0) {
          this.form.forEach(item => {
            item.duration = this.__formatDuration(item.createdTime, item.recoverTime)
          })
        }
      },
      uploadFile() {
        this.$refs.fileInput.click()
      },
      fileChange(e) {
        const file = e.target.files[0]
        if(file) {
          const mb = file.size / (1024 * 1024)
          if(mb > 5) {
            this.$message({
              message: '文件不能超过5M，请重新上传！',
              type: 'warning'
            });
            return
          }
          const formData = new FormData()
          formData.append('file', file)
          fileService.upload(formData, this.fileCategory).then(res => {
            if (res.status == 200) {
              this.confirmForm.fileCode = res.data
              const pos = this.$refs.fileInput.value.lastIndexOf("\\")
              this.confirmForm.fileName = this.$refs.fileInput.value.substring(pos + 1)
            } else {
              this.$message.error(res.message);
            }
          })
        }
      },
      removeFile() {
        this.confirmForm.fileCode = ""
        this.confirmForm.fileName = ""
      },
      goAlarmDetail(item) {
        this.$toPage({ name: 'alarmDetail', params: { id: item.id}} )
      },
      goAlarmRuleDetail(item) {
        this.$toPage({ name: 'alarmRuleDetail',
          query: {
            resourceClass: item.resourceClass
          }, 
          params: { id: item.detectorId }} 
        )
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
        } else if(yesterdayYear === targetYear && yesterdayMonth === targetMonth && yesterdayDay === targetDay) {
          return -1
        } else {
          return -2
        }
      }
    },
  }
</script>

<style lang="scss" scoped>
  .timelineChart-container {
    width: 100%;
    height: 100%;
    margin: 0 auto;
    background: var(--dashboard-chart-bg);
    .chart-wrapper {
      height: 100%;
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
              font-size: 8px;
              color: var(--basic-font-color);
              position: absolute;
              top: 4px;
              right: 4px;
              z-index: 99;
              &.urgency {
                color: #F84040;
              }
              &.senior {
                color: #AC2DE9;
              }
              &.lurgency {
                color: #F88240;
              }
              &.general {
                color: #F2EB40;
              }
              &.hint {
                color: #44B2FF;
              }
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
      .chart-body {
        flex: 1;
        overflow-y: auto;
        overflow-x: hidden;
        padding-left: 16px;
        padding-right: 16px;
        margin-top: 26px;
        margin-bottom: 3px;
        .alarm-item-wrapper {
          min-width: 470px;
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
                border: 2px solid rgb(247, 64, 64, 0.2);
              }
              &.senior-bd {
                border: 2px solid rgb(174, 47, 233, 0.2)              
              }
              &.lurgency-bd {
                border: 2px solid rgb(248, 131, 63, 0.2)              
              }
              &.general-bd {
                border: 2px solid rgb(242, 236, 64, 0.2)              
              }
              &.hint-bd {
                border: 2px solid rgb(69, 177, 255, 0.2);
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
              border-radius: 50%;
              font-size: 12px;
              line-height: 16px;
              text-align: center;
              color: #FFFFFF;
              &.urgency {
                background: #F84040;
              }
              &.senior {
                background: #AC2DE9;
              }
              &.lurgency {
                background: #F88240;
              }
              &.general {
                background: #F2EB40;
              }
              &.hint {
                background: #44B2FF;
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
              .content-item {
                font-size: 14px;
                font-weight: 400;
                color: var(--basic-font-color);
                line-height: 30px;
                display: flex;
                .content-item-text {
                  flex: 1;
                  overflow: hidden;
                  white-space: nowrap;
                  text-overflow: ellipsis;
                }
                .content-item-label {
                  color: #39ADFF;
                  cursor: pointer;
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
    }
  }
  .file-list {
    float: right;
    height: 32px;
    line-height: 32px;
    margin-right: 5px;
    .file-success, .file-remove {
      font-size: 12px;
    }
    .file-success {
      display: inline-block;
      color: #52BC47;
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
</style>