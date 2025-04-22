<template>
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
            <hite-row>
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

            <!-- second row -->
            <hite-row>
              <hite-col :span="12">
                <hite-form-item label="IP地址">
                  <hite-input v-model="form.resourceIp" :readonly="true"></hite-input>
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
            <hite-form-item label="">
              <hite-static-table
                ref="ipTable"
                :value="ipAlarmValueList"
                :config="ipTableConfig"
                key="2"
              >
              </hite-static-table>
            </hite-form-item>
          </main>
        </hite-collapse-item>

        <hite-collapse-item
          title="告警规则"
          name="3"
        >
          <main class="content">
            <hite-row>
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
          v-if="!hideMap.fishboneData"
          title="所有告警"
          name="4"
          class="fishbone-collapse-item"
        >
          <fishbone-chart :fishboneData="fishboneData" :showMore="showMore" :showEllipsis="showEllipsis"/>
        </hite-collapse-item>
        <hite-collapse-item v-if="!hideMap.confirmDataList" title="留言信息" name="5">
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
</template>

<script>
  import fileService from "@/api/file/fileService.js";
  import moTemplateService from "@/api/monitor/moTemplateService.js";
  import metricsService from '@/api/monitor/metricsService.js';
  import { isObject } from "@/utils/index.js";
  import utils from '@/utils/utils.js'
  import AlarmLabel from '@/app/components/alarm/label';
  import FishboneChart from "@/app/monitor/alarm/detail/fishbone-chart.vue";
  import { ensureLineLeftPosition, initFishboneData } from "@/app/monitor/alarm/detail/common.js"

  export default {
    components: {
      AlarmLabel,
      FishboneChart
    },
    inject: ['formData'],
    props: {
      hideMap: {
        type: Object,
        default: () => {
          return {};
        },
      },
    },
    data() {
      return {
        ipTableConfig: {
          selectMode: false,
          columns: [
            { name: "ip", label: "IP地址", sortable: false ,  width: 150, type:"IP", widthFixed: true},
            { name: "mac", label: "MAC地址", sortable: false },
            { name: "linkIp", label: "接入设备", sortable: false },
            { name: "linkPort", label: "接入端口", sortable: false }
          ],
          sort: {},
        },
        rules: {},
        delayOptions: [{ value: 0, label: "0次" }, { value: 1, label: "1次" }, { value: 2, label: "2次" }, { value: 3, label: "3次" }],
        templateOptions: [],
        fishboneData: [],
        variableList: [],
        showMore: false,
        showEllipsis: false,
        ipAlarmValueList: [],
        ipAlarmRuleList: [],
        isCollectionType: false,
        columns: [],
      }
    },
    computed: {
      form() {
        return this.formData()
      },
    },
    created() {
      this.init()
    },
    methods: {
      init() {
        const { showMore, showEllipsis } = initFishboneData(this.fishboneData, this.form)
        this.showMore = showMore
        this.showEllipsis = showEllipsis

        if (isObject(this.form.alarmValue) && Object.keys(this.form.alarmValue).length > 0) {
          this.ipAlarmValueList = [this.form.alarmValue];
        }

        if (this.form.detectorExpression) {
          this.ipAlarmRuleList = [this.form.detectorExpression]
        }

        ensureLineLeftPosition(this.fishboneData)
        this.getNodeTemplateList()
      },
      getNodeTemplateList() {
        if (!this.form.detectorExpression.resourceClass) {
          this.templateOptions = []
          return
        }
        return moTemplateService.queryTemplateList({
          filters: [],
          pageNum: 1,
          pageSize: 100,
          resourceClass: this.form.detectorExpression.resourceClass
        }).then(res => {
          if (res.status == 200) {
            const templateList = res.data.rows
            this.templateOptions = []
            templateList && templateList.length > 0 && templateList.forEach(item => {
              this.templateOptions.push({
                label: item.label,
                value: item.id,
                isDefault: item.isDefault,
              })
            })
          } else {
            // this.$message.error(res.message);
            this.$errorTip(res.message)
          }
        })
      },
      formatterTime(time) {
        if (!time) {
          return ''
        }
        return utils.timestampToString(time, 'YYYY-MM-dd HH:mm:ss')
      },
      downFile(fileCode) {
        fileService.download(fileCode)
      },
      openAddKbDialog() {
        this.$emit('openAddKbDialog')
      },
      openSearchKbDialog() {
        this.$emit('openSearchKbDialog')
      },
    }
  }
</script>
