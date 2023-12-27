<template>
  <div class="container alarmDetail-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button type="primary" @click="goback">返回</hite-button>
        <hite-button type="primary" @click="popConfirmAlarm"
          >确认告警</hite-button
        >
        <hite-button
          type="primary"
          @click="recoverAlarm"
          v-if="form.alarmStatus === 'ALARM'"
          >人工恢复</hite-button
        >
      </div>
      <section class="main-content">
        <hite-form
          :model="form"
          :rules="rules"
          label-position="right"
          label-width="120px"
          ref="form"
          class="content-form"
        >
          <hite-collapse>
            <hite-collapse-item title="基本信息" name="1">
              <main class="content">
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="告警名称" prop="alarmLabel">
                      <hite-input
                        v-model="form.alarmLabel"
                        readonly="readonly"
                      ></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="告警等级" prop="alarmLevel">
                      <div
                        class="level-bg"
                        :class="getLevelStatusColor(form.alarmLevel)"
                      >
                        <hite-enum
                          :value="form.alarmLevel"
                          enum="monitor_detector_level"
                        ></hite-enum>
                      </div>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="资源名称" prop="resourceId">
                      <resource-picker
                        v-model="form.resourceId"
                        :meta="'Resource'"
                        detailPage="performance"
                        :readonly="true"
                      ></resource-picker>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="告警类型" prop="alarmType">
                      <hite-select
                        v-model="form.alarmType"
                        enum="monitor_detector_type"
                        disabled
                      ></hite-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row>
                  <hite-col :span="12">
                    <hite-form-item label="告警时间" prop="alarmTime">
                      <hite-input
                        :value="formatterTime(form.alarmTime)"
                        readonly="readonly"
                      ></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="持续时长" prop="duration">
                      <hite-input
                        v-model="form.duration"
                        readonly="readonly"
                      ></hite-input>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row v-if="form.alarmStatus == 'RECOVER'">
                  <hite-col :span="12">
                    <hite-form-item label="恢复时间" prop="recoverTime">
                      <hite-input
                        :value="formatterTime(form.recoverTime)"
                        readonly="readonly"
                      ></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="恢复原因" prop="recoverReason">
                      <hite-select
                        v-model="form.recoverReason"
                        enum="alarm_recover_reason"
                        disabled
                      ></hite-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row v-if="form.alarmType == 'trap'">
                  <hite-col :span="12">
                    <hite-form-item label="版本" prop="protocol">
                      <hite-select
                        :value="form.alarmValue && form.alarmValue.version"
                        :options="snmpOptions"
                        disabled
                      ></hite-select>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="共同体名" prop="community">
                      <hite-input
                        :value="form.alarmValue && form.alarmValue.community"
                        readonly
                      ></hite-input>
                    </hite-form-item>
                  </hite-col>
                </hite-row>

                <hite-row v-if="form.alarmType == 'syslog'">
                  <hite-col :span="12">
                    <hite-form-item label="Syslog等级" prop="protocol">
                      <hite-select
                        v-model="form.alarmValue.level"
                        first
                        :disabled="true"
                      >
                        <el-option
                          v-for="(item, index) in syslogLevel"
                          :label="item"
                          :key="index"
                          :value="index"
                        />
                      </hite-select>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="Syslog类型" prop="type">
                      <hite-select
                        placeholder="请选择"
                        v-model="form.alarmValue.type"
                        first
                        :disabled="true"
                      >
                        <el-option
                          v-for="(item, index) in syslogType"
                          :label="item"
                          :key="index"
                          :value="index"
                        />
                      </hite-select>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main>
            </hite-collapse-item>
            <hite-collapse-item title="告警值" name="2">
              <main class="content">
                <hite-form-item
                  label="日志"
                  prop="properties"
                  v-if="form.alarmType === 'syslog'"
                >
                  <el-input
                    type="textarea"
                    :rows="2"
                    v-model="form.alarmValue.content"
                    readonly
                  >
                  </el-input>
                </hite-form-item>
                <hite-form-item label="" v-else>
                  <hite-static-table
                    ref="indicatorItemTable"
                    :value="indicatorItemPage"
                    :config="indicatorItemTableConfig"
                    key="1"
                    v-if="form.alarmType !== 'trap'"
                  >
                    <template v-slot:row="data">
                      <span v-if="data.column.name == 'value'">
                        {{ data.row.value + data.row.unit }}
                      </span>
                    </template>
                  </hite-static-table>
                  <hite-static-table
                    ref="trapTable"
                    :value="variableList"
                    :config="trapTableConfig"
                    key="2"
                    v-else
                  >
                  </hite-static-table>
                </hite-form-item>
              </main>
            </hite-collapse-item>
            <!-- v-if 不生效，不要修改！！！ -->
            <hite-collapse-item
              title="告警规则"
              name="3"
              v-show="form.alarmType === 'syslog'"
            >
              <main class="content">
                <hite-row>
                  <hite-col :span="24">
                    <hite-form-item label="告警条件">
                      <conditionTableVue
                        :data="form.syslogExpression"
                        :readonly="true"
                      />
                    </hite-form-item>
                  </hite-col>
                </hite-row>
              </main>
            </hite-collapse-item>
            <hite-collapse-item
              title="告警规则"
              name="3"
              v-show="form.alarmType !== 'syslog'"
            >
              <main class="content">
                <hite-row v-if="form.alarmType != 'trap'">
                  <hite-col :span="12">
                    <hite-form-item label="告警规则" prop="detectorLabel">
                      <hite-link :border="true" @click="toAlarmRuleDetail">{{ form.detectorLabel }}</hite-link>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="指标名称" prop="indicatorLabel">
                      <hite-link :border="true" @click="toMetricsDetail">{{ form.indicatorLabel }}</hite-link>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row v-if="form.alarmType == 'trap' && form.alarmValue && form.alarmValue.version == 'V1'">
                  <hite-col :span="12">
                    <hite-form-item label="Trap类型" prop="type">
                      <hite-select
                        :value="form.alarmValue && form.alarmValue.type"
                        enum="generic_trap"
                        disabled
                      ></hite-select>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="企业OID" prop="oid">
                      <hite-input
                        :value="form.alarmValue && form.alarmValue.oid"
                        readonly
                      ></hite-input>
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row v-if="form.alarmType != 'trap'">
                  <hite-form-item label="参数设置" prop="detectorExpression">
                    <hite-filter-panel
                      v-model="form.detectorExpression"
                      :columns="columns"
                      v-if="showfilterPanel"
                      :headerTitles="[
                        '参数',
                        '指标项名称',
                        '比较符',
                        '阈值',
                        '关联条件',
                      ]"
                      readonly
                    ></hite-filter-panel>
                  </hite-form-item>
                </hite-row>
                <hite-row v-else>
                  <hite-form-item label="参数设置" prop="detectorExpression">
                    <hite-filter-panel
                      :value="form.detectorExpression"
                      :columns="[]"
                      v-if="showfilterPanel"
                      :headerTitles="[
                        '参数',
                        'OID',
                        '比较符',
                        '阈值',
                        '关联条件',
                      ]"
                      columnType="input"
                      readonly
                    ></hite-filter-panel>
                  </hite-form-item>
                </hite-row>
              </main>
            </hite-collapse-item>
            <hite-collapse-item
              title="历史告警"
              name="4"
            >
              <main class="content" style="24px 40px 24px 20px;">
                <div class="fishbone">
                  <div class="fishbone-tail" style="width: 86px; height: 100px">
                    <svg-icon
                      icon-class="fishbone-tail"
                      style="width: 100%; height: 100%"
                    />
                  </div>
                  <div class="fishbone-body">
                    <div class="fishbone-thorn-wrapper">
                      <div class="fishbone-thorn bottom-thorn bottom-thorn1">
                        <svg-icon
                          icon-class="fishbone-bottom-thorn"
                          style="width: 100%; height: 100%"
                        />
                        <div
                          class="msg-text"
                          v-if="
                            form.historyAlarmList &&
                            form.historyAlarmList.length >= 2
                          "
                        >
                          <div
                            class="msg-text-date"
                            v-if="
                              form.historyAlarmList &&
                              form.historyAlarmList.length >= 1
                            "
                            @click="
                              $router.push({
                                name: 'alarmHistoryPage',
                                params: {
                                  resourceId: form.resourceId,
                                  detectorId: form.detectorId,
                                },
                              })
                            "
                          >
                            <a class="more-recover">更多</a>
                          </div>
                        </div>
                      </div>
                      <div class="fishbone-thorn top-thorn top-thorn1">
                        <svg-icon
                          :icon-class="
                            form.historyAlarmList &&
                            form.historyAlarmList.length >= 7 &&
                            form.historyAlarmList[6].id == form.id
                              ? 'fishbone-top-thorn-current'
                              : 'fishbone-top-thorn'
                          "
                          style="width: 100%; height: 100%"
                        />
                        <div
                          class="msg-text"
                          v-if="
                            form.historyAlarmList &&
                            form.historyAlarmList.length >= 7
                          "
                        >
                          <div
                            :class="[
                              'msg-text-date',
                              {
                                'current-msg-text-date':
                                  form.historyAlarmList[6].id == form.id,
                              },
                            ]"
                            @click="alarmClick(form.historyAlarmList[6])"
                          >
                            {{
                              formatterTime(form.historyAlarmList[6].alarmTime)
                            }}
                          </div>
                        </div>
                      </div>

                      <div class="fishbone-thorn bottom-thorn bottom-thorn2">
                        <svg-icon
                          :icon-class="
                            form.historyAlarmList &&
                            form.historyAlarmList.length >= 6 &&
                            form.historyAlarmList[5].id == form.id
                              ? 'fishbone-top-thorn-current'
                              : 'fishbone-bottom-thorn'
                          "
                          style="width: 100%; height: 100%"
                        />
                        <div
                          class="msg-text"
                          v-if="
                            form.historyAlarmList &&
                            form.historyAlarmList.length >= 6
                          "
                        >
                          <div
                            :class="[
                              'msg-text-date',
                              {
                                'current-msg-text-date':
                                  form.historyAlarmList[5].id == form.id,
                              },
                            ]"
                            @click="alarmClick(form.historyAlarmList[5])"
                          >
                            {{
                              formatterTime(form.historyAlarmList[5].alarmTime)
                            }}
                          </div>
                        </div>
                      </div>
                      <div class="fishbone-thorn top-thorn top-thorn2">
                        <svg-icon
                          :icon-class="
                            form.historyAlarmList &&
                            form.historyAlarmList.length >= 5 &&
                            form.historyAlarmList[4].id == form.id
                              ? 'fishbone-top-thorn-current'
                              : 'fishbone-top-thorn'
                          "
                          style="width: 100%; height: 100%"
                        />
                        <div
                          class="msg-text"
                          v-if="
                            form.historyAlarmList &&
                            form.historyAlarmList.length >= 5
                          "
                        >
                          <div
                            :class="[
                              'msg-text-date',
                              {
                                'current-msg-text-date':
                                  form.historyAlarmList[4].id == form.id,
                              },
                            ]"
                            @click="alarmClick(form.historyAlarmList[4])"
                          >
                            {{
                              formatterTime(form.historyAlarmList[4].alarmTime)
                            }}
                          </div>
                        </div>
                      </div>

                      <div class="fishbone-thorn bottom-thorn bottom-thorn3">
                        <svg-icon
                          :icon-class="
                            form.historyAlarmList &&
                            form.historyAlarmList.length >= 4 &&
                            form.historyAlarmList[3].id == form.id
                              ? 'fishbone-top-thorn-current'
                              : 'fishbone-bottom-thorn'
                          "
                          style="width: 100%; height: 100%"
                        />
                        <div
                          class="msg-text"
                          v-if="
                            form.historyAlarmList &&
                            form.historyAlarmList.length >= 4
                          "
                        >
                          <div
                            :class="[
                              'msg-text-date',
                              {
                                'current-msg-text-date':
                                  form.historyAlarmList[3].id == form.id,
                              },
                            ]"
                            @click="alarmClick(form.historyAlarmList[3])"
                          >
                            {{
                              formatterTime(form.historyAlarmList[3].alarmTime)
                            }}
                          </div>
                        </div>
                      </div>
                      <div class="fishbone-thorn top-thorn top-thorn3">
                        <svg-icon
                          :icon-class="
                            form.historyAlarmList &&
                            form.historyAlarmList.length >= 3 &&
                            form.historyAlarmList[2].id == form.id
                              ? 'fishbone-top-thorn-current'
                              : 'fishbone-top-thorn'
                          "
                          style="width: 100%; height: 100%"
                        />
                        <div
                          class="msg-text"
                          v-if="
                            form.historyAlarmList &&
                            form.historyAlarmList.length >= 3
                          "
                        >
                          <div
                            :class="[
                              'msg-text-date',
                              {
                                'current-msg-text-date':
                                  form.historyAlarmList[2].id == form.id,
                              },
                            ]"
                            @click="alarmClick(form.historyAlarmList[2])"
                          >
                            {{
                              formatterTime(form.historyAlarmList[2].alarmTime)
                            }}
                          </div>
                        </div>
                      </div>

                      <div class="fishbone-thorn bottom-thorn bottom-thorn4">
                        <svg-icon
                          :icon-class="
                            form.historyAlarmList &&
                            form.historyAlarmList.length >= 2 &&
                            form.historyAlarmList[1].id == form.id
                              ? 'fishbone-top-thorn-current'
                              : 'fishbone-bottom-thorn'
                          "
                          style="width: 100%; height: 100%"
                        />
                        <div
                          class="msg-text"
                          v-if="
                            form.historyAlarmList &&
                            form.historyAlarmList.length >= 2
                          "
                        >
                          <div
                            :class="[
                              'msg-text-date',
                              {
                                'current-msg-text-date':
                                  form.historyAlarmList[1].id == form.id,
                              },
                            ]"
                            @click="alarmClick(form.historyAlarmList[1])"
                          >
                            {{
                              formatterTime(form.historyAlarmList[1].alarmTime)
                            }}
                          </div>
                        </div>
                      </div>
                      <div class="fishbone-thorn top-thorn top-thorn4">
                        <svg-icon
                          :icon-class="
                            form.historyAlarmList &&
                            form.historyAlarmList.length >= 1 &&
                            form.historyAlarmList[0].id == form.id
                              ? 'fishbone-top-thorn-current'
                              : 'fishbone-top-thorn'
                          "
                          style="width: 100%; height: 100%"
                        />
                        <div
                          class="msg-text"
                          v-if="
                            form.historyAlarmList &&
                            form.historyAlarmList.length >= 1
                          "
                        >
                          <div
                            :class="[
                              'msg-text-date',
                              {
                                'current-msg-text-date':
                                  form.historyAlarmList[0].id == form.id,
                              },
                            ]"
                            @click="alarmClick(form.historyAlarmList[0])"
                          >
                            {{
                              formatterTime(form.historyAlarmList[0].alarmTime)
                            }}
                          </div>
                        </div>
                      </div>
                    </div>
                    <svg-icon
                      icon-class="fishbone-body"
                      style="
                        width: calc(100% + 15px);
                        height: 100%;
                        position: absolute;
                        top: 0;
                        left: 0;
                      "
                    />
                  </div>
                  <div
                    class="fishbone-head"
                    style="width: 139px; height: 152px"
                  >
                    <svg-icon
                      icon-class="fishbone-head"
                      style="width: 100%; height: 100%"
                    />
                  </div>
                </div>
              </main>
            </hite-collapse-item>
            <hite-collapse-item title="确认信息" name="5">
              <main
                class="msg-container"
                v-if="form.confirmDataList && form.confirmDataList.length > 0"
              >
                <template v-for="(item, index) in form.confirmDataList">
                  <div
                    class="left-msg-container"
                    v-if="index % 2 === 0"
                    :key="item.id"
                  >
                    <div class="msg-head">
                      <span class="confirm-name"
                        >确认人：{{ item.account }}</span
                      >
                      <span class="confirm-time"
                        >确认时间：{{ formatterTime(item.time) }}</span
                      >
                      <span
                        class="confirm-file"
                        v-if="item.fileCode != null && item.fileCode != ''"
                      >
                        附件：
                        <a
                          style="color: #39adff; line-height: 32px"
                          @click="downFile(item.fileCode)"
                        >
                          <i class="el-icon-document"></i
                          ><span>{{ item.fileName }}</span>
                        </a>
                      </span>
                    </div>
                    <div class="msg-body">
                      <div class="confirm-avatar">
                        <img
                          v-if="__getAvatar(item.account) != ''"
                          :src="
                            'ops/api/v1/icon/download/' +
                            __getAvatar(item.account)
                          "
                          style="height: 100%; width: 100%"
                        />
                        <img
                          referrerpolicy="no-referrer"
                          src="@/icons/img/avatar.png"
                          v-else
                          style="width: 100%; height: 100%; border-radius: 50%"
                        />
                      </div>
                      <div class="confirm-msg">
                        {{ item.confirmInfo }}
                      </div>
                    </div>
                  </div>
                  <div class="right-msg-container" v-else :key="item.id">
                    <div class="msg-head">
                      <span
                        class="confirm-file"
                        v-if="item.fileCode != null && item.fileCode != ''"
                      >
                        附件：
                        <a
                          style="color: #39adff; line-height: 32px"
                          @click="downFile(item.fileCode)"
                        >
                          <i class="el-icon-document"></i
                          ><span>{{ item.fileName }}</span>
                        </a>
                      </span>
                      <span class="confirm-name"
                        >确认人：{{ item.account }}</span
                      >
                      <span class="confirm-time"
                        >确认时间：{{ formatterTime(item.time) }}</span
                      >
                    </div>
                    <div class="msg-body">
                      <div class="confirm-msg">
                        {{ item.confirmInfo }}
                      </div>
                      <div class="confirm-avatar">
                        <img
                          v-if="__getAvatar(item.account) != ''"
                          :src="
                            'ops/api/v1/icon/download/' +
                            __getAvatar(item.account)
                          "
                          style="height: 100%; width: 100%"
                        />
                        <img
                          referrerpolicy="no-referrer"
                          src="@/icons/img/avatar.png"
                          v-else
                          style="width: 100%; height: 100%; border-radius: 50%"
                        />
                      </div>
                    </div>
                  </div>
                </template>
              </main>
              <div class="no-data" v-else>
                <p class="no-data-text">暂无数据</p>
              </div>
            </hite-collapse-item>
          </hite-collapse>
        </hite-form>
      </section>
    </section>
    <hite-dialog
      title="确认告警"
      :visible.sync="dialogConfirmVisible"
      width="30%"
    >
      <hite-form
        :model="confirmForm"
        :rules="confirmRules"
        label-position="right"
        label-width="80px"
        ref="confirmForm"
        class="dialog-form"
      >
        <hite-form-item label="附件" prop="fileCode" style="margin-bottom: 3px">
          <a style="color: #46a0fc; line-height: 32px" @click="uploadFile"
            >点击</a
          ><span style="line-height: 32px">上传附件</span>
          <form ref="fileform" style="display: none">
            <input type="file" ref="fileInput" @change="fileChange" />
          </form>
          <div
            class="file-list"
            v-if="confirmForm.fileCode != null && confirmForm.fileCode != ''"
          >
            <i class="el-icon-document"></i>
            <span>{{ confirmForm.fileName }}</span>
            <i class="file-success iconfont">&#xe63a;</i>
            <i class="file-remove iconfont" @click="removeFile">&#xe62f;</i>
          </div>
        </hite-form-item>
        <hite-form-item label="确认信息" prop="confirmInfo">
          <hite-input
            v-model="confirmForm.confirmInfo"
            placeholder="请输入"
            type="textarea"
            maxlength="255"
            :rows="3"
          ></hite-input>
        </hite-form-item>
      </hite-form>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="dialogConfirmVisible = false">取消</hite-button>
        <hite-button type="primary" @click="confirmAlarm">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog
      title="历史数据"
      :visible.sync="showRecoverChartVisible"
      width="1000px"
    >
      <div class="dialog-wrapper">
        <history-chart v-if="showRecoverChartVisible" :data="newMetricsForm" />
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="primary" @click="showRecoverChartVisible = false"
          >确定</hite-button
        >
      </div>
    </hite-dialog>
    <hite-dialog
      title="实时数据"
      :visible.sync="showAlarmChartVisible"
      width="1000px"
    >
      <div class="dialog-wrapper">
        <alarm-chart v-if="showAlarmChartVisible" :data="newMetricsForm" />
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="primary" @click="showAlarmChartVisible = false"
          >确定</hite-button
        >
      </div>
    </hite-dialog>
    <hite-beeper
      v-if="isBeeper && this.form.alarmStatus === 'ALARM'"
      type="timer"
      :timeout="1"
      @beep="refreshDuration"
    ></hite-beeper>
  </div>
</template>

<script src="./alarmDetail.js">
</script>

<style lang="scss" scoped>
.alarmDetail-container {
  .input-span {
    ::v-deep .el-input__inner {
      cursor: pointer;
    }
  }
  .fishbone {
    display: flex;
    justify-content: center;
    align-items: center;
    margin-left: 120px;
    margin-right: 100px;
    height: 314px;
    .fishbone-body {
      position: relative;
      flex: 1;
      height: 4px;
      padding-right: 106px;
      transform: translateX(-1px);
      .more-recover {
        position: absolute;
        right: 27px;
        bottom: 4px;
        height: 22px;
        font-size: 14px;
        font-weight: 400;
        color: #39adff;
        line-height: 22px;
      }
      .fishbone-thorn-wrapper {
        margin-left: -30px;
        position: relative;
        height: 4px;
        .fishbone-thorn {
          position: absolute;
          width: 56px;
          height: 130px;
        }
        .msg-text {
          position: absolute;
          left: 50%;
          transform: translateX(-50%);
          color: var(--basic-font-color);
          white-space: nowrap;
          .msg-text-date {
            font-size: 14px;
            font-weight: 400;
            height: 22px;
            line-height: 22px;
            color: #39adff;
            cursor: pointer;
            &.current-msg-text-date {
              color: var(--basic-font-color);
              cursor: default;
            }
          }
        }
        .top-thorn {
          bottom: 4px;
          .msg-text {
            top: -22px;
          }
        }
        .bottom-thorn {
          top: 4px;
          transform: translateX(-18px);
          .msg-text {
            bottom: -22px;
          }
        }
        .top-thorn1 {
          right: 75%;
        }
        .top-thorn2 {
          right: 50%;
        }
        .top-thorn3 {
          right: 25%;
        }
        .top-thorn4 {
          right: 0%;
        }
        .bottom-thorn1 {
          right: 75%;
        }
        .bottom-thorn2 {
          right: 50%;
        }
        .bottom-thorn3 {
          right: 25%;
        }
        .bottom-thorn4 {
          right: 0%;
        }
      }
    }
  }
  .msg-container {
    padding: 24px 92px;
    .left-msg-container {
      width: 57%;
      margin-right: auto;
      .msg-head {
        padding-left: 56px;
        text-align: left;
        height: 22px;
        font-size: 14px;
        font-weight: 400;
        color: var(--basic-font-color);
        line-height: 22px;
        margin-bottom: 4px;
        > span:nth-child(n + 2) {
          margin-left: 24px;
        }
      }
      .msg-body {
        display: flex;
        justify-content: flex-start;
        align-items: flex-start;
        .confirm-avatar {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          margin-right: 16px;
        }
        .confirm-msg {
          flex: 1;
          padding: 10px;
          font-size: 14px;
          font-weight: 400;
          color: var(--basic-font-color);
          line-height: 22px;
          word-wrap: break-word;
          text-align: left;
          background: rgba(173, 211, 255, 0.4);
          border-radius: 4px 4px 4px 4px;
        }
      }
    }
    .right-msg-container {
      width: 57%;
      margin-left: auto;
      .msg-head {
        padding-right: 56px;
        text-align: right;
        height: 22px;
        font-size: 14px;
        font-weight: 400;
        color: var(--basic-font-color);
        line-height: 22px;
        margin-bottom: 4px;
        > span:first-child {
          margin-right: 24px;
        }
      }
      .msg-body {
        display: flex;
        justify-content: flex-end;
        align-items: flex-start;
        .confirm-avatar {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          margin-left: 16px;
        }
        .confirm-msg {
          flex: 1;
          padding: 10px;
          font-size: 14px;
          font-weight: 400;
          color: var(--basic-font-color);
          line-height: 22px;
          word-wrap: break-word;
          text-align: right;
          background: rgba(166, 166, 166, 0.2);
          border-radius: 4px 4px 4px 4px;
        }
      }
    }
  }

  .no-data {
    padding-top: 8px;
    text-align: center;
    .no-data-text {
      height: 40px;
      line-height: 40px;
      color: var(--basic-font-color);
    }
  }

  .dialog-wrapper {
    height: 100%;
    display: flex;
    flex-direction: column;
  }

  .level-bg {
    display: inline-block;
    height: 26px;
    line-height: 26px;
    padding: 0 16px;
    border-radius: 2px 2px 2px 2px;
    text-align: center;
    &.urgency {
      background-color: #f84040;
    }
    &.senior {
      background-color: #ac2de9;
    }
    &.lurgency {
      background-color: #f88240;
    }
    &.general {
      background-color: #f2eb40;
    }
    &.hint {
      background-color: #44b2ff;
    }
  }
  .file-list {
    float: right;
    height: 32px;
    line-height: 32px;
    margin-right: 5px;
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
</style>
