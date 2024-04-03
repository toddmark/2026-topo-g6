<template>
  <div class="container alarmDetail-container">
    <section class="main-collapse-wrapper">
      <div class="btns-wrapper">
        <hite-button @click="goback">返回</hite-button>
        <hite-button @click="openConfirmRecoverDialog" permission="monitor:alarm:recover" v-if="form.alarmStatus === 'ALARM'"
          >恢复</hite-button
        >
        <hite-button
          v-if="form.alarmType === 'storm'"
          type="primary"
          @click="showStormAlarmPlay"
          >风暴播放</hite-button
        >
        <hite-button type="primary" @click="showSnapshotData" v-if="form.alarmType == 'perf' && snapshotData">快照数据</hite-button>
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
                <!-- first row -->
                <hite-row
                  v-if="
                    ['perf', 'trap', 'syslog', 'ip'].includes(this.form.alarmType)
                  "
                >
                  <hite-col :span="12">
                    <hite-form-item label="告警名称" prop="alarmLabel">
                      <hite-input
                        v-model="form.alarmLabel"
                        :readonly="true"
                      ></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="告警等级" prop="alarmLevel">
                      <alarm-label :value="form.alarmLevel"></alarm-label>
                    </hite-form-item>
                  </hite-col>
                </hite-row>

                <!-- first row -->
                <hite-row v-if="['storm'].includes(form.alarmType)">
                  <hite-col :span="24">
                    <hite-form-item label="告警规则" prop="alarmLabel">
                      <hite-input
                        v-model="form.alarmLabel"
                        type="textarea"
                        :rows="1"
                        readonly="readonly"
                      ></hite-input>
                    </hite-form-item>
                  </hite-col>
                </hite-row>

                <!-- second row -->
                <hite-row
                  v-if="
                    ['perf', 'trap', 'syslog', 'ip'].includes(this.form.alarmType)
                  "
                >
                  <hite-col :span="12">
                    <hite-form-item v-if="['trap', 'syslog'].includes(this.form.alarmType) && form.resourceId == null || ['ip'].includes(this.form.alarmType)" label="IP地址">
                      <hite-input v-model="form.resourceIp" :readonly="true"></hite-input>
                    </hite-form-item>
                    <hite-form-item v-else label="资源名称" prop="resourceId">
                      <!-- <resource-picker
                        v-model="form.resourceId"
                        :meta="'Resource'"
                        detailPage="performance"
                        :readonly="true"
                      ></resource-picker> -->
                      <hite-input v-model="form.resourceLabel" :readonly="true"></hite-input>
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

                <!-- second row -->
                <hite-row v-if="['storm'].includes(form.alarmType)">
                  <hite-col :span="12">
                    <hite-form-item label="告警类型" prop="alarmType">
                      <hite-select
                        v-model="form.alarmType"
                        enum="monitor_detector_type"
                        disabled
                      ></hite-select>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="12">
                    <hite-form-item label="告警等级" prop="alarmLevel">
                      <alarm-label :value="form.alarmLevel"></alarm-label>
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
                        :value="form.duration"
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
              </main>
            </hite-collapse-item>
            <hite-collapse-item title="告警值" name="2">
              <main class="content">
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
                    v-if="form.alarmType == 'perf'"
                  >
                    <template v-slot:row="data">
                      <template v-if="data.column.name == 'value'">
                        <hite-enum v-model="data.row.value" :enum="data.row.dict" v-if="data.row.dataType == 'enum'"/>
                        <span v-else>                         
                          {{ data.row.value + data.row.unit }}
                        </span>
                      </template>
                    </template>
                  </hite-static-table>
                  <!-- 风暴告警值 table -->
                  <hite-static-table
                    key="storm"
                    v-else-if="form.alarmType == 'storm'"
                    :value="stormAlarmTable"
                    :config="stormAlarmTableConfig"
                  >
                    <template v-slot:row="data">
                      <span v-if="data.column.name == 'value'">
                        {{ data.row.value ? data.row.value : ''  }}
                      </span>
                    </template>
                  </hite-static-table>
                  <hite-static-table
                    ref="ipTable"
                    :value="ipAlarmValueList"
                    :config="ipTableConfig"
                    key="2"
                    v-else-if="form.alarmType === 'ip'"
                  >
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

            <hite-collapse-item
              title="告警规则"
              name="3"
              v-if="['perf', 'trap', 'syslog','storm', 'ip'].includes(this.form.alarmType)"
            >
              <main class="content">
                <hite-row v-if="form.alarmType == 'perf'">
                  <template v-if="form.detectorExpression.isOffAlarm">
                    <hite-col :span="12">
                      <hite-form-item label="告警规则" prop="detectorLabel">
                        <hite-input :value="form.detectorLabel" readonly></hite-input>
                      </hite-form-item>
                    </hite-col>
                  </template>
                  <template v-else>
                    <hite-col :span="12">
                      <hite-form-item label="告警规则" prop="detectorLabel">
                        <!-- <hite-link :border="true" @click="toAlarmRuleDetail">{{ form.detectorLabel }}</hite-link> -->
                        <hite-link :border="true" @click="popAlarmRuleDetail">{{
                          form.detectorLabel
                        }}</hite-link>
                      </hite-form-item>
                    </hite-col>
                    <hite-col :span="12">
                      <hite-form-item label="指标名称" prop="indicatorLabel">
                        <hite-link :border="true" @click="toMetricsDetail">{{
                          form.indicatorLabel
                        }}</hite-link>
                      </hite-form-item>
                    </hite-col>
                  </template>
                </hite-row>
                <hite-row
                  v-if="
                    form.alarmType == 'trap' &&
                    form.alarmValue &&
                    form.alarmValue.version == 'V1'
                  "
                >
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
                <hite-row v-if="form.alarmType == 'perf'">
                  <template v-if="form.detectorExpression.isOffAlarm">
                    <hite-form-item label="参数设置">
                      <hite-filter-panel
                        v-if="showfilterPanel"
                        v-model="form.detectorExpression"
                        :level-limit="2"
                        column-type="indicator"
                        :meta="form.resourceClass"
                        :headerTitles="[
                          '参数',
                          '指标项名称',
                          '比较符',
                          '阈值',
                          '关联条件',
                        ]"
                        :columns="columns"
                        readonly
                      ></hite-filter-panel>
                    </hite-form-item>
                  </template>
                  <template v-else>
                    <hite-form-item label="参数设置">
                      <hite-filter-panel
                        v-model="form.detectorExpression.expressions"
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
                  </template>
                </hite-row>
                <hite-row v-if="form.alarmType == 'trap'">
                  <hite-form-item label="参数设置">
                    <hite-filter-panel
                      :value="form.detectorExpression.expressions"
                      :column-type="'input'"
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
                <hite-row v-if="form.alarmType == 'syslog'">
                  <hite-col :span="24">
                    <hite-form-item label="告警信息">
                      <conditionTableVue
                        :data="form.syslogExpression"
                        :readonly="true"
                      />
                    </hite-form-item>
                  </hite-col>
                </hite-row>
                <hite-row v-if="form.alarmType == 'storm'">
                  <div class="net-storm-card clearfix">
                    <span class="title">设备指标</span>
                    <el-col :span="12">
                      <hite-form-item
                        label="CPU平均使用率(%)"
                        class="el-form-item-with-ckb"
                      >
                        <el-input-number
                          class="w95"
                          controls-position="right"
                          :disabled="true"
                          v-model="form.detectorExpression.cpu"
                          :min="0"
                          :max="100"
                        ></el-input-number>
                      </hite-form-item>
                    </el-col>
                    <el-col :span="12">
                      <hite-form-item label="运行状态">
                        <el-checkbox
                          style="margin-left: 6%;"
                          :disabled="true"
                          v-model="form.detectorExpression.connectedEnable"
                        ></el-checkbox>
                      </hite-form-item>
                    </el-col>
                    <el-col :span="12">
                      <hite-form-item
                        label="端口接收广播包(pps)"
                        class="el-form-item-with-ckb"
                      >
                        <el-input-number
                          class="w95"
                          controls-position="right"
                          :disabled="true"
                          v-model="form.detectorExpression.inPkt"
                          :min="0"
                          :max="99999999"
                        ></el-input-number>
                      </hite-form-item>
                    </el-col>
                    <el-col :span="12">
                      <hite-form-item
                        label="端口发送广播包(pps)"
                        class="el-form-item-with-ckb"
                      >
                        <el-input-number
                          class="w95"
                          controls-position="right"
                          :disabled="true"
                          v-model="form.detectorExpression.outPkt"
                          :min="0"
                          :max="99999999"
                        ></el-input-number>
                      </hite-form-item>
                    </el-col>
                    <el-col :span="12">
                      <hite-form-item
                        label="端口接受丢包数(pps)"
                        class="el-form-item-with-ckb"
                      >
                        <el-input-number
                          class="w95"
                          controls-position="right"
                          :disabled="true"
                          v-model="form.detectorExpression.inDiscard"
                          :min="0"
                          :max="99999999"
                        ></el-input-number>
                      </hite-form-item>
                    </el-col>
                    <el-col :span="12">
                      <hite-form-item
                        label="端口发送丢包数(pps)"
                        class="el-form-item-with-ckb"
                      >
                        <el-input-number
                          class="w95"
                          controls-position="right"
                          :disabled="true"
                          v-model="form.detectorExpression.outDiscard"
                          :min="0"
                          :max="99999999"
                        ></el-input-number>
                      </hite-form-item>
                    </el-col>
                  </div>

                  <div class="net-storm-card clearfix">
                    <span class="title">采集器指标</span>
                    <el-col :span="12">
                      <hite-form-item label="接收广播包(pps)">
                        <el-input-number
                          class="w95"
                          :disabled="true"
                          controls-position="right"
                          v-model="form.detectorExpression.collectorInPkt"
                          :readonly="true"
                          :min="0"
                          :max="99999999"
                        ></el-input-number>
                      </hite-form-item>
                    </el-col>
                    <el-col :span="12">
                      <hite-form-item label="采集器">
                        <samplingSelect
                          style="width: 94%;float: right;"
                          :disabled="true"
                          v-model="form.detectorExpression.collectorId"
                        ></samplingSelect>
                      </hite-form-item>
                    </el-col>
                  </div>

                  <div class="net-storm-card clearfix">
                    <span class="title">风暴触发设置</span>
                    <el-col :span="12">
                      <hite-form-item
                        label="风暴触发门限(%)"
                        class="storm-detect"
                      >
                        <el-input-number
                          class="w95"
                          :disabled="true"
                          controls-position="right"
                          :min="0"
                          :max="100"
                          v-model="form.detectorExpression.stormRate"
                        />
                      </hite-form-item>
                    </el-col>
                  </div>
                </hite-row>
                <hite-row v-if="form.alarmType == 'ip'">
                  <hite-col :span="12">
                    <hite-form-item label="告警策略" prop="detectorLabel">
                      <!-- <hite-link :border="true" @click="toAlarmRuleDetail">{{ form.detectorLabel }}</hite-link> -->
                      <hite-input v-model="form.detectorLabel" readonly="readonly"></hite-input>
                    </hite-form-item>
                  </hite-col>
                  <hite-col :span="24" v-if="form.alarmValue && form.alarmValue.whitelisted">
                    <hite-form-item label="准入名单" prop="detectorLabel">
                      <hite-static-table
                        :value="ipAlarmRuleList"
                        :config="ipTableConfig"
                        key="2"
                      >
                      </hite-static-table>
                    </hite-form-item>
                  </hite-col>
                </hite-row>

              </main>
            </hite-collapse-item>
            <hite-collapse-item
              title="所有告警"
              name="4"
              class="fishbone-collapse-item"
            >
              <main class="fishbone-box">
                <div class="fishbone">
                  <svg-icon
                    :icon-class="
                      $$theme == 'dark'
                        ? 'fishbone-body-dark'
                        : 'fishbone-body-light'
                    "
                    style="width: 1241px; height: 353px"
                  />
                  <svg-icon
                    :icon-class="
                      $$theme == 'dark'
                        ? 'fishbone-add-kb-dark'
                        : 'fishbone-add-kb-light'
                    "
                    class="fishbone-add-kb"
                    title="新增知识"
                    style="width: 40px; height: 40px"
                    @click="openAddKbDialog"
                  />
                  <svg-icon
                    :icon-class="
                      $$theme == 'dark'
                        ? 'fishbone-kb-search-dark'
                        : 'fishbone-kb-search-light'
                    "
                    class="fishbone-kb-search"
                    title="知识查询"
                    style="width: 52px; height: 52px"
                    @click="openSearchKbDialog"
                  />

                  <a
                    @click="
                      $toPage({
                        name: 'alarmHistoryPage',
                        params: {
                          resourceId: form.resourceId,
                          detectorId: form.detectorId,                   
                        },
                        query: { alarmType: form.alarmType, source: 'alarmDetail', isOffAlarm: form.detectorExpression && form.detectorExpression.isOffAlarm? true: false },
                      })
                    "
                    style="color: #39adff"
                    class="to-more-page"
                    v-if="showMore"
                  >
                    更多
                  </a>

                  <template v-for="(item, index) in fishboneData">
                    <div
                      class="fishbone-data-item fishbone-data-item-top"
                      :style="'left: ' + item.left + 'px'"
                      :key="item.id"
                      v-if="index % 2 == 0"
                    >
                      <div class="fishbone-data-item-text">
                        <div class="fishbone-data-item-text-icon">
                          <svg-icon
                            :icon-class="
                              $$theme == 'dark'
                                ? 'fishbone-text-dark'
                                : 'fishbone-text-light'
                            "
                            class="fishbone-text"
                            style="width: 194px; height: 36px"
                          />
                        </div>
                        <div
                          :class="[
                            'fishbone-data-item-text-content',
                            { current: item.isCurrent },
                          ]"
                          @click="goDetail(item)"
                        >
                          {{ formatterTime(item.alarmTime) }}
                        </div>
                      </div>
                      <div class="fishbone-data-item-line">
                        <svg-icon
                          icon-class="fishbone-line-top"
                          class="fishbone-line-top"
                          style="width: 38px; height: 67px"
                        />
                        <div
                          class="fishbone-line-unrecover-div"
                          v-if="item.alarmStatus == 'ALARM'"
                        >
                          <svg-icon
                            icon-class="fishbone-line-unrecover"
                            class="fishbone-line-unrecover"
                            style="width: 20px; height: 20px"
                          />
                        </div>
                      </div>
                    </div>
                    <div
                      class="fishbone-data-item fishbone-data-item-bottom"
                      :style="'left: ' + item.left + 'px'"
                      :key="item.id"
                      v-else
                    >
                      <div class="fishbone-data-item-line">
                        <svg-icon
                          icon-class="fishbone-line-bottom"
                          class="fishbone-line-bottom"
                          style="width: 37px; height: 67px"
                        />
                        <div
                          class="fishbone-line-unrecover-div"
                          v-if="item.alarmStatus == 'ALARM'"
                        >
                          <svg-icon
                            icon-class="fishbone-line-unrecover"
                            class="fishbone-line-unrecover"
                            style="width: 20px; height: 20px"
                          />
                        </div>
                      </div>
                      <div class="fishbone-data-item-text">
                        <div class="fishbone-data-item-text-icon">
                          <svg-icon
                            :icon-class="
                              $$theme == 'dark'
                                ? 'fishbone-text-dark'
                                : 'fishbone-text-light'
                            "
                            class="fishbone-text"
                            style="width: 194px; height: 36px"
                          />
                        </div>
                        <div
                          :class="[
                            'fishbone-data-item-text-content',
                            { current: item.isCurrent },
                          ]"
                          @click="goDetail(item)"
                        >
                          {{ formatterTime(item.alarmTime) }}
                        </div>
                      </div>
                    </div>
                  </template>
                  <div class="more-symbol-wrapper" v-if="showEllipsis">
                    <div class="more-symbol"></div>
                    <div class="more-symbol"></div>
                    <div class="more-symbol"></div>
                  </div>
                </div>
              </main>
            </hite-collapse-item>
            <hite-collapse-item title="留言信息" name="5">
              <main
                class="msg-container"
                v-if="form.confirmDataList && form.confirmDataList.length > 0"
              >
                <template v-for="(item, index) in form.confirmDataList">
                  <div
                    class="left-msg-container side-msg-container"
                    v-if="index % 2 === 0"
                    :key="item.id"
                  >
                    <div class="msg-head">
                      <hite-tooltip
                        effect="dark"
                        :content="item.account"
                        placement="top"
                      >
                        <span class="confirm-name"
                          >留言人：{{ item.account }}</span
                        >
                      </hite-tooltip>
                      <span class="confirm-time"
                        >留言时间：{{ formatterTime(item.time) }}</span
                      >
                      <hite-tooltip
                        effect="dark"
                        :content="item.fileName"
                        placement="top"
                      >
                        <span
                          class="confirm-file"
                          v-if="item.fileCode != null && item.fileCode != ''"
                        >
                          <span class="confirm-file-title">附件：</span>
                          <a
                            style="color: #39adff; line-height: 32px"
                            @click="downFile(item.fileCode)"
                          >
                            <i class="el-icon-document"></i
                            ><span>{{ item.fileName }}</span>
                          </a>
                        </span>
                      </hite-tooltip>
                    </div>
                    <div class="msg-body">
                      <div class="confirm-avatar">
                        <hite-img
                          :code="__getAvatar(item.account)"
                          v-if="__getAvatar(item.account) != ''"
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
                  <div
                    class="right-msg-container side-msg-container"
                    v-else
                    :key="item.id"
                  >
                    <div class="msg-head">
                      <hite-tooltip
                        effect="dark"
                        :content="item.fileName"
                        placement="top"
                      >
                        <span
                          class="confirm-file"
                          v-if="item.fileCode != null && item.fileCode != ''"
                        >
                          <span class="confirm-file-title">附件：</span>
                          <a
                            style="color: #39adff; line-height: 32px"
                            @click="downFile(item.fileCode)"
                          >
                            <i class="el-icon-document"></i
                            ><span>{{ item.fileName }}</span>
                          </a>
                        </span>
                      </hite-tooltip>
                      <hite-tooltip
                        effect="dark"
                        :content="item.account"
                        placement="top"
                      >
                        <span class="confirm-name"
                          >留言人：{{ item.account }}</span
                        >
                      </hite-tooltip>
                      <span class="confirm-time"
                        >留言时间：{{ formatterTime(item.time) }}</span
                      >
                    </div>
                    <div class="msg-body">
                      <div class="confirm-msg">
                        {{ item.confirmInfo }}
                      </div>
                      <div class="confirm-avatar">
                        <hite-img
                          :code="__getAvatar(item.account)"
                          v-if="__getAvatar(item.account) != ''"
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
    <div class="leave-message-entry-container">
      <hite-tooltip
        :value="showLeaveMessageTooltip"
        popper-class="leave-message-tooltip"
        placement="top"
        trigger="click"
        :manual="true"
        :visible-arrow="false"
      >
        <div slot="content" class="leave-message-content">
          <div class="leave-message-container">
            <div class="leave-message-title-container">
              <div class="leave-message-title">留言</div>
              <div class="leave-message-close-btn" @click="showLeaveMessageTooltip = false">
                <i class="iconfont">&#xe62f;</i>
              </div>
            </div>
            <hite-form
              :model="confirmForm"
              :rules="confirmRules"
              label-position="right"
              label-width="65px"
              ref="confirmForm"
              class="leave-message-entry-form"
            >
              <hite-form-item label="留言" prop="confirmInfo">
                <hite-input
                  v-model="confirmForm.confirmInfo"
                  placeholder="请输入"
                  type="textarea"
                  maxlength="255"
                  :rows="3"
                ></hite-input>
              </hite-form-item>
              <hite-form-item label="文件" prop="fileCode" style="margin-bottom: 3px">
                <a class="upload-file" style="color: #46a0fc; line-height: 32px" @click="uploadFile"
                  >点击上传</a
                >
                <form ref="fileform" style="display: none">
                  <input type="file" ref="fileInput" @change="fileChange" />
                </form>
                <div class="file-list-container">
                  <div
                    class="file-list"
                    v-if="confirmForm.fileCode != null && confirmForm.fileCode != ''"
                  >
                    <i class="el-icon-document"></i>
                    <span class="file-name">{{ confirmForm.fileName }}</span>
                    <i class="file-success iconfont">&#xe63a;</i>
                    <i class="file-remove iconfont" @click="removeFile">&#xe62f;</i>
                  </div>
                </div>
              </hite-form-item>
            </hite-form>
            <div class="leave-message-footer">
              <hite-button type="default" @click="showLeaveMessageTooltip = false"
                >取消</hite-button
              >
              <hite-button @click="confirmAlarm">确定</hite-button>
            </div>
          </div>
        </div>
        <div class="leave-message-entry-wrapper">
          <div class="leave-message-entry" title="留言" @click="openLeaveMessageTooltip">
            <i class="iconfont">&#xe6a4;</i>
          </div>
        </div>
      </hite-tooltip>
    </div>
    <hite-dialog
      title="历史数据"
      :visible.sync="showRecoverChartVisible"
      width="900px"
      @close="showRecoverChartVisible = false"
    >
      <div class="dialog-wrapper">
        <history-chart v-if="showRecoverChartVisible" :data="newMetricsForm" />
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="showRecoverChartVisible = false">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog
      title="实时数据"
      :visible.sync="showAlarmChartVisible"
      width="900px"
      @close="showAlarmChartVisible = false"
    >
      <div class="dialog-wrapper">
        <real-time-chart v-if="showAlarmChartVisible" :data="newMetricsForm" />
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="showAlarmChartVisible = false">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog
      class="common-dialog alarm-detail-kb-dialog"
      :visible.sync="addKbData.addkbFormVisible"
      title="新增知识"
      width="65%"
      top="9vh"
      :show-close="true"
      :before-close="closeAddKbDialog"
      @close="closeAddKbDialog"
    >
      <div class="dialog-wrapper" v-loading="addKbData.addKbFormLoading">
        <hite-form
          ref="addkbForm"
          label-width="75px"
          :model="addKbData.addkbForm"
          :rules="addKbData.addkbFormRules"
          style="padding: 5px 8px 5px 10px"
        >
          <hite-collapse>
            <hite-collapse-item title="基本配置" name="1">
              <el-row class="first-row">
                <el-col :span="12">
                  <hite-form-item label="知识名称" prop="label">
                    <hite-input
                      v-model="addKbData.addkbForm.label"
                      maxlength="50"
                      placeholder="请输入"
                    ></hite-input>
                  </hite-form-item>
                </el-col>
                <el-col :span="12">
                  <hite-form-item label="标记" prop="flag">
                    <hite-select
                      v-model="addKbData.addkbForm.flag"
                      enum="system_flag"
                      disabled
                    ></hite-select>
                  </hite-form-item>
                </el-col>
                <el-col :span="12">
                  <hite-form-item label="知识分类" prop="categoryId">
                    <hite-select
                      v-model="addKbData.addkbForm.categoryId"
                      :options="addKbData.categoryOptions"
                      placeholder="请选择"
                    />
                  </hite-form-item>
                </el-col>
                <el-col :span="12">
                  <hite-form-item label="标签" prop="tags">
                    <hite-select
                      v-model="addKbData.addkbForm.tags"
                      :options="addKbData.tagOptions"
                      vDomKey="tags"
                      multiple
                      filterable
                      allow-create
                      default-first-option
                    ></hite-select>
                  </hite-form-item>
                </el-col>
              </el-row>
              <el-row>
                <el-col :span="24">
                  <hite-form-item label="描述" prop="description">
                    <hite-input
                      type="textarea"
                      :rows="2"
                      v-model="addKbData.addkbForm.description"
                      maxlength="500"
                      placeholder="请输入"
                    ></hite-input>
                  </hite-form-item>
                </el-col>
              </el-row>
            </hite-collapse-item>
            <hite-collapse-item
              title="知识配置"
              name="2"
              v-loading="addKbData.tinymceLoading"
              element-loading-text="加载中"
            >
              <el-row class="first-row">
                <el-col :span="24">
                  <hite-form-item label="内容" prop="originalContent">
                    <tinymce
                      v-if="addKbData.addkbFormVisible"
                      :height="300"
                      v-model="addKbData.addkbForm.originalContent"
                      @load-finish="tinymceLoadFinish"
                    />
                  </hite-form-item>
                </el-col>
              </el-row>
            </hite-collapse-item>
          </hite-collapse>
        </hite-form>
      </div>
      <span
        slot="footer"
        class="dialog-footer"
        v-loading="addKbData.addKbFormLoading"
        element-loading-text=" "
        element-loading-spinner=" "
      >
        <hite-button type="default" @click="closeAddKbDialog">取消</hite-button>
        <hite-button :loading="addKbData.btnLoading" @click="confirmAddKbDialog"
          >确定</hite-button
        >
      </span>
    </hite-dialog>
    <hite-dialog
      title="告警规则详情"
      :visible.sync="alarmRuleDetailVisible"
      width="80%"
      @close="alarmRuleDetailVisible = false"
    >
      <div class="dialog-wrapper">
        <div class="container alarmRuleDetail-container">
          <section class="main-collapse-wrapper">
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
                          <hite-form-item label="告警规则" prop="label">
                            <hite-input
                              v-model="form.detectorExpression.label"
                              readonly="readonly"
                            ></hite-input>
                          </hite-form-item>
                        </hite-col>
                        <hite-col :span="12">
                          <hite-form-item label="标记">
                            <hite-select
                              v-model="form.detectorExpression.flag"
                              enum="system_flag"
                              disabled
                            ></hite-select>
                          </hite-form-item>
                        </hite-col>
                      </hite-row>
                      <hite-row>
                        <hite-col :span="12">
                          <hite-form-item label="告警等级" prop="level">
                            <el-radio-group
                              v-model="form.detectorExpression.level"
                              disabled
                              class="level-radios"
                              style="padding-right: 20px"
                            >
                              <el-radio :label="5"
                                ><span class="urgency">紧急</span></el-radio
                              >
                              <el-radio :label="4"
                                ><span class="senior">高级</span></el-radio
                              >
                              <el-radio :label="3"
                                ><span class="lurgency">普通</span></el-radio
                              >
                              <el-radio :label="2"
                                ><span class="general">警告</span></el-radio
                              >
                              <el-radio :label="1"
                                ><span class="hint">提示</span></el-radio
                              >
                            </el-radio-group>
                          </hite-form-item>
                        </hite-col>
                        <hite-col :span="12">
                          <hite-form-item label="告警类型" prop="type">
                            <hite-select
                              v-model="form.detectorExpression.type"
                              enum="monitor_detector_type"
                              disabled
                            ></hite-select>
                          </hite-form-item>
                        </hite-col>
                      </hite-row>
                      <hite-row>
                        <hite-col :span="12">
                          <hite-form-item label="告警延迟">
                            <!-- <el-input-number v-model="form.alarmDelay" controls-position="right" disabled></el-input-number> -->
                            <hite-select
                              v-model="form.detectorExpression.alarmDelay"
                              :options="delayOptions"
                              disabled
                            ></hite-select>
                          </hite-form-item>
                        </hite-col>
                        <hite-col :span="12">
                          <hite-form-item label="恢复延迟" prop="recoverDelay">
                            <!-- <el-input-number v-model="form.recoverDelay" controls-position="right" disabled></el-input-number> -->
                            <hite-select
                              v-model="form.detectorExpression.recoverDelay"
                              :options="delayOptions"
                              disabled
                            ></hite-select>
                          </hite-form-item>
                        </hite-col>
                      </hite-row>
                      <hite-row>
                        <hite-col :span="12">
                          <hite-form-item label="监控规则" prop="templates">
                            <hite-select
                              v-model="form.detectorExpression.templates"
                              :options="templateOptions"
                              multiple
                              disabled
                            ></hite-select>
                          </hite-form-item>
                        </hite-col>
                        <hite-col :span="12">
                          <hite-form-item label="人工恢复" prop="manualRecover">
                            <hite-checkbox
                              v-model="form.detectorExpression.manualRecover"
                              disabled
                            ></hite-checkbox>
                          </hite-form-item>
                        </hite-col>
                      </hite-row>
                      <hite-row>
                        <hite-col>
                          <hite-form-item label="描述" prop="description">
                            <hite-input
                              v-model="form.detectorExpression.description"
                              type="textarea"
                              readonly="readonly"
                            ></hite-input>
                          </hite-form-item>
                        </hite-col>
                      </hite-row>
                    </main>
                  </hite-collapse-item>
                  <hite-collapse-item title="告警信息" name="2">
                    <main class="content">
                      <hite-row>
                        <hite-col :span="12">
                          <hite-form-item label="指标名称" prop="indicator">
                            <hite-input
                              :value="
                                form.detectorExpression.indicator
                                  ? form.detectorExpression.indicator.label
                                  : ''
                              "
                              readonly="readonly"
                            ></hite-input>
                          </hite-form-item>
                        </hite-col>
                      </hite-row>
                      <hite-row>
                        <hite-form-item
                          label="参数设置"
                          prop="expressions"
                          v-if="
                            form.detectorExpression.indicator != null &&
                            form.detectorExpression.indicator != ''
                          "
                        >
                          <hite-filter-panel
                            v-model="form.detectorExpression.expressions"
                            :columns="columns"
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
                    </main>
                  </hite-collapse-item>
                  <hite-collapse-item title="恢复信息" name="3">
                    <main class="content">
                      <hite-form-item label="恢复信息">
                        <hite-radio-group
                          v-model="form.detectorExpression.customRecover"
                          disabled
                        >
                          <el-radio :label="false">不满足告警条件</el-radio>
                          <el-radio :label="true">自定义</el-radio>
                        </hite-radio-group>
                      </hite-form-item>
                      <hite-form-item
                        label="参数设置"
                        prop="recoverExpressions"
                        v-if="
                          form.detectorExpression.customRecover &&
                          form.detectorExpression.indicator != null &&
                          form.detectorExpression.indicator != ''
                        "
                      >
                        <hite-filter-panel
                          v-model="form.detectorExpression.recoverExpressions"
                          :columns="columns"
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
                    </main>
                  </hite-collapse-item>
                </hite-collapse>
              </hite-form>
            </section>
          </section>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button @click="alarmRuleDetailVisible = false">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog
      title="提示"
      class="confirm-recover-dialog common-dialog"
      :visible.sync="confirmRecoverDialogVisible"
      width="420px"
      top="30vh"
      @close="closeConfirmRecoverDialog"
    >
      <div class="dialog-wrapper">
        <i class="el-icon-warning"></i>
        <div class="tip-words">确认恢复吗?</div>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeConfirmRecoverDialog">取消</hite-button>
        <hite-button :loading="handleConfirmDialogCfmLoading" @click="handleConfirmDialogCfm">确定</hite-button>
      </div>
    </hite-dialog>
    <hite-dialog
      :title="(snapshotData && (snapshotData.label + '-')) + '快照数据'"
      :visible.sync="snapshotDataDialogVisible"
      width="80%"
      @close="closeSnapshotDataDialog"
    >
      <div class="dialog-wrapper" v-if="snapshotData">
        <snap-shot-form :data="snapshotData" v-if="snapshotData.type == 'struct'"></snap-shot-form>
        <snap-shot-table :data="snapshotData" v-if="snapshotData.type == 'collection'"></snap-shot-table>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeSnapshotDataDialog">取消</hite-button>
        <hite-button @click="closeSnapshotDataDialog">确定</hite-button>
      </div>
    </hite-dialog>
    <StormAlarmPlay ref="stormAlarmPlay" />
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
  .main-collapse-wrapper {
    .main-content {
      .hite-collapse {
        .el-collapse-item {
          min-width: 1260px;
          &.fishbone-collapse-item {
            ::v-deep .el-collapse-item__content {
              padding-bottom: 0;
            }
            .fishbone-box {
              height: 351px;
              .fishbone {
                width: 1268px;
                height: 351px;
                margin: 0 auto;
                overflow-y: hidden;
                position: relative;
                .fishbone-add-kb {
                  position: absolute;
                  top: 133px;
                  right: 55px;
                  cursor: pointer;
                }
                .fishbone-kb-search {
                  position: absolute;
                  top: 79px;
                  right: 10px;
                  cursor: pointer;
                }

                .fishbone-data-item {
                  width: 192px;
                  position: absolute;
                  .fishbone-data-item-text {
                    position: relative;
                    .fishbone-data-item-text-icon {
                      width: 194px;
                      height: 36px;
                    }
                    .fishbone-data-item-text-content {
                      position: absolute;
                      left: 0;
                      top: 50%;
                      transform: translateY(-50%);
                      width: 194px;
                      height: 22px;
                      font-size: 14px;
                      font-weight: 400;
                      color: #39adff;
                      line-height: 22px;
                      text-align: center;
                      cursor: pointer;
                      &.current {
                        color: var(--basic-font-color);
                        cursor: default;
                      }
                    }
                  }
                  .fishbone-line-unrecover-div {
                    position: absolute;
                    width: 20px;
                    height: 20px;
                    animation: wheel-rotate 2s linear infinite;
                  }

                  &.fishbone-data-item-top {
                    top: 70px;
                    .fishbone-data-item-line {
                      width: 38px;
                      height: 67px;
                      margin-left: 94px;
                      margin-top: -1px;
                      position: relative;
                      .fishbone-line-unrecover-div {
                        bottom: -3px;
                        right: -4px;
                        // bottom: 0;
                        // right: 0;
                        // transform: translate(3.9px, 3px);
                        // transform: translate(100%, -100%);
                      }
                    }
                    .fishbone-data-item-text {
                      margin-top: 1px;
                    }
                  }
                  &.fishbone-data-item-bottom {
                    top: 160px;
                    .fishbone-data-item-line {
                      width: 37px;
                      height: 67px;
                      margin-left: 96px;
                      position: relative;
                      .fishbone-line-unrecover-div {
                        top: -4px;
                        right: -3px;
                        // top: 0;
                        // right: 0;
                        // transform: translate(3.5px, -3.5px);
                        // transform: translate(100%, -100%);
                      }
                    }
                    .fishbone-data-item-text {
                      margin-top: -1px;
                    }
                  }
                }
                .more-symbol-wrapper {
                  position: absolute;
                  top: 163.5px;
                  left: 298px;
                  color: #656565;
                  display: flex;
                  justify-content: flex-start;
                  align-items: center;
                  .more-symbol {
                    width: 4px;
                    height: 4px;
                    box-sizing: content-box;
                    background: #656565;
                    // border-radius: 0px 0px 0px 0px;
                    border-radius: 50%;
                    border: 1px solid #e9ecf1;
                    &:nth-child(n + 2) {
                      margin-left: 3px;
                    }
                  }
                }
                .to-more-page {
                  position: absolute;
                  top: 155px;
                  left: 108px;
                  font-size: 14px;
                  font-weight: 400;
                  z-index: 99;
                  line-height: 26px;
                  padding: 0 4px;
                }
              }
            }

            @keyframes wheel-rotate {
              from {
                transform: rotate(0);
              }
              to {
                transform: rotate(-360deg);
              }
            }
          }
        }
      }
    }
  }
  .input-span {
    ::v-deep .el-input__inner {
      cursor: pointer;
    }
  }

  .msg-container {
    padding: 24px 92px;
    .side-msg-container {
      .msg-head {
        display: flex;
        align-items: center;
        .confirm-file,
        .confirm-name {
          overflow: hidden;
          white-space: nowrap;
          text-overflow: ellipsis;
          max-width: 150px;
        }
        .confirm-file {
          color: rgb(57, 173, 255);
          .confirm-file-title {
            color: var(--basic-font-color);
          }
        }
      }
      .msg-body .confirm-msg {
        word-break: break-all;
      }
    }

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
        justify-content: start;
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
        justify-content: end;
        > span:not(:last-child) {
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
          text-align: left;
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

  .leave-message-entry-container {
    position: fixed;
    right: 21px;
    bottom: 21px;
    width: 48px;
    height: 48px;
    border-radius: 50%;
    box-shadow: 0px 0px 16px 0px rgba(0,0,0,0.16);
    margin-top: 8px;
    background: #39ADFF;
    display: flex;
    align-items: center;
    justify-content: center;
    user-select: none;
    cursor: pointer;
    .leave-message-entry-wrapper {
      .leave-message-entry {
        position: absolute;
        left: 0;
        right: 0;
        top: 0;
        bottom: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        .iconfont {
          color: #ffffff;
          font-size: 23px;
        }
      }
    }
  }
}
</style>
<style lang="scss">
.alarm-detail-kb-dialog {
  .el-row {
    padding-left: 38px;
  }
  .el-collapse-item__content {
    padding: 16px 0;
  }
}
.confirm-recover-dialog {
  .dialog-wrapper {
    color: var(--basic-font-color);
    display: flex;
    align-items: center;
    padding: 10px 24px;
    .el-icon-warning {
      color: #E6A23C;
      font-size: 24px;
    }
    .tip-words {
      margin-left: 12px;
    }
  }
}
.net-storm-card {
  position: relative;
  margin-bottom: 20px;
  padding-top: 20px;
  padding-bottom: 10px;
  padding-left: 10px;
  border: 1px solid var(--basic-border-color);
  border-radius: 4px;
  .title {
    position: absolute;
    top: -12px;
    left: 12px;
    background-color: var(--basic-bg-color);
  }
  //discusting
  .w95.el-input-number {
    width: 94%;
    float: right;
  }
}
.leave-message-tooltip {
  border: none !important;
  padding: 0;
  background: transparent !important;
  .leave-message-content {
    padding: 4px 8px;
    background: var(--alarm-detail-message-tooltip-bg) !important;
    color: var(--basic-font-color) !important;
    width: 584px;
    position: relative;
    box-shadow: 0px 0px 10px 0px rgba(0,0,0,0.16);
    border-radius: 8px;
    left: -10px;
    top: -20px;

    .leave-message-container {
      .leave-message-title-container {
        display: flex;
        justify-content: space-between;
        align-items: center;
        .leave-message-title {
          font-size: 14px;
          font-weight: 600;
        }
        .leave-message-close-btn {
          cursor: pointer;
          .iconfont {
            font-size: 13px;
            color: var(--el-dialog__headerbtn-el-icon-color);
          }
        }
      }
      .leave-message-entry-form {
        background: var(--basic-bg-color);
        padding: 16px 8px 3px;
        border-radius: 4px;

        .el-form-item__content {
          display: flex;
          .upload-file {
            white-space: nowrap;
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
      .leave-message-footer {
        margin-top: 4px;
        display: flex;
        justify-content: flex-end;
        .el-button {
          min-width: 56px !important;
        }
      }
    }
  }
}
</style>
