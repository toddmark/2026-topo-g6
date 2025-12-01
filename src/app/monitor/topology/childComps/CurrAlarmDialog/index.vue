<template>
  <div>
    <hite-dialog
      :title="title"
      :visible.sync="ipTableVisible"
      width="1200px"
      top="10vh"
      @close="closeIpTableDialog"
    >
      <div class="dialog-wrapper">
        <el-tabs v-if="ipTableVisible" v-model="selectedTab" type="card">
          <el-tab-pane label="当前告警" name="currentAlarm">
            <div class="imported-log-wrapper">
              <curr-alarm
                v-if="ipTableVisible"
                :params="params"
                :settingData="settingData"
              />
            </div>
          </el-tab-pane>
          <el-tab-pane label="历史告警" name="historyAlarm" lazy>
            <div class="dialog-table-wrapper">
              <hite-main-table
                ref="alarmHistoryTable"
                :config="tableConfig"
                :page="page"
                @load="loadPage"
              >
                <template v-slot:row="data">
                  <hite-cell-tooltip
                    v-if="data.column.name === 'alarmLabel'"
                    :value="data.row.alarmLabel"
                    is-link
                    @click="openAlarmDetailDialog({ item: data.row })"
                  />
                  <alarm-label
                    v-if="data.column.name === 'alarmLevel'"
                    :value="data.row.alarmLevel"
                  />
                  <template v-if="data.column.name === 'indicatorLabel'">
                    <hite-cell-tooltip :value="data.row.indicatorLabel" />
                  </template>
                </template>
              </hite-main-table>
            </div>
          </el-tab-pane>
        </el-tabs>
      </div>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeIpTableDialog"
          >关闭</hite-button
        >
      </div>
    </hite-dialog>

    <hite-dialog
      class="common-dialog"
      title="留言"
      :visible.sync="dialogConfirmVisible"
      width="30%"
      @close="dialogConfirmVisible = false"
    >
      <hite-form
        :model="confirmForm"
        :rules="confirmRules"
        label-position="right"
        label-width="80px"
        ref="confirmForm"
        class="dialog-form leave-message-entry-form"
      >
        <hite-form-item label="留言" prop="confirmInfo">
          <hite-input
            v-model="confirmForm.confirmInfo"
            placeholder="请输入"
            type="textarea"
            maxlength="255"
            :rows="4"
          ></hite-input>
        </hite-form-item>
        <hite-form-item label="文件" prop="fileCode" style="margin-bottom: 3px">
          <a
            class="upload-file"
            style="color: #46a0fc; line-height: 32px"
            @click="uploadFile"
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
              <hite-tooltip
                :content="confirmForm.fileName"
                effect="dark"
                placement="top"
              >
                <span class="file-name">{{ confirmForm.fileName }}</span>
              </hite-tooltip>
              <i class="file-success iconfont">&#xe63a;</i>
              <i class="file-remove iconfont" @click="removeFile">&#xe62f;</i>
            </div>
          </div>
        </hite-form-item>
      </hite-form>
      <div slot="footer" class="dialog-footer">
        <hite-button type="default" @click="dialogConfirmVisible = false"
          >取消</hite-button
        >
        <hite-button @click="confirmAlarm">确定</hite-button>
      </div>
    </hite-dialog>

    <alarm-detail-dialog
      v-if="alarmDetailDialogCfg.visible"
      :visible="alarmDetailDialogCfg.visible"
      :id="alarmDetailDialogCfg.id"
      @close="closeAlarmDetailDialog"
    />
  </div>
</template>

<script>
import alarmService from "@/api/monitor/alarmService.js";
import CurrAlarm from "@/app/home/dashboard/widget/alarm/chart.vue";
import AlarmLabel from "@/app/components/alarm/label";
import AlarmDetailDialog from "@/app/components/alarm/detailDialog/index.vue";
import { getArray, param } from "@/utils/index";
import { deleteAlarm } from "@/app/monitor/alarm/utils/request.js";
import { getAlarmDetailDialogCfg } from "@/app/home/dashboard/widget/alarm/timeline/utils/config.js";
import { getTableConfig } from "./utils/config";
import { queryHistoryList } from "./utils/request";

import { executeAnimation } from "@/app/monitor/topology/g6Assets/utils";
export default {
  name: "CurrAlarmDialog",
  components: {
    AlarmDetailDialog,
    CurrAlarm,
    AlarmLabel,
  },

  data() {
    return {
      title: "",
      resourceId: null,
      alarmType: null,
      alarmLevel: null,
      params: {},
      ipTableVisible: false,
      settingData: {
        frequency: -1,
      },
      selectedTab: "currentAlarm",
      tableConfig: getTableConfig({ vm: this }),
      page: [],
      dialogConfirmVisible: false,
      confirmForm: {
        alarmId: null,
        confirmInfo: "",
        fileCode: "",
        fileName: "",
      },
      confirmRules: {
        confirmInfo: [{ required: true, message: "不能为空", trigger: "blur" }],
      },
      alarmDetailDialogCfg: getAlarmDetailDialogCfg(),
    };
  },
  watch: {},

  created() {},

  methods: {
    openDialog(resourceId, params = {}) {
      console.log(`☢️ ~ openDialog ~ params:`, params)
      this.resourceId = resourceId;
      this.title = params.title || "告警信息";

      // 设置告警级别
      let alarmLevel = getArray(params.alarmLevel);

      if (alarmLevel.length === 0) {
        alarmLevel = this.$store.getters.dictionaryInfo[
          "monitor_detector_level"
        ].options.map((option) => parseInt(option.value));
      }

      this.alarmLevel = alarmLevel;

      // 设置告警类型
      let { alarmType } = params;

      if (!alarmType) {
        alarmType = this.$$hiteConfig.topo.config.currAlarmType;
      }

      this.alarmType = alarmType;

      this.params = {
        resourceId: this.resourceId,
        alarmType,
        alarmLevel,
        showRecentRecoverInterval: false,
      };

      if (params.resourceClass) {
        if (Array.isArray(params.resourceClass)) {
          this.params.resourceClass = params.resourceClass;
        } else {
          this.params.resourceClass = [params.resourceClass];
        }
      }

      if (params.title.includes("链路")) {
        // 链路只有性能告警
        this.params.alarmType = ["perf"];
      }
      this.ipTableVisible = true;
      this.settingData = {
        frequency: -1
      }
    },
    closeIpTableDialog() {
      this.resourceId = null;
      this.ipTableVisible = false;
      this.selectedTab = "currentAlarm";
      this.tableConfig = getTableConfig({ vm: this });
      this.page = [];
      this.dialogConfirmVisible = false;
      this.confirmForm = {
        alarmId: null,
        confirmInfo: "",
        fileCode: "",
        fileName: "",
      };
    },
    async loadPage(config) {
      config = JSON.parse(JSON.stringify(config));
      config.alarmStatus = "RECOVER";
      config.alarmType = this.alarmType;
      config.resourceId = this.resourceId;

      if (this.alarmLevel.length > 0) {
        const filters = [
          this.__newFilter({
            column: "alarmLevel",
            comparison: "IN",
            params: this.alarmLevel,
          }),
        ];
        config.filters = this.__andFilters(config.filters, filters);
      }

      const { success, message, page, total } = await queryHistoryList({
        config,
        vm: this,
      });

      if (!success) {
        return this.$errorTip(message);
      }

      this.page = page;
      this.$set(this.tableConfig, "total", total);
    },
    popConfirmAlarm({ id }) {
      this.confirmForm.alarmId = id;
      this.confirmForm.confirmInfo = "";
      this.confirmForm.fileCode = "";
      this.confirmForm.fileName = "";
      this.dialogConfirmVisible = true;
    },
    uploadFile() {
      this.$refs.fileInput.click();
    },
    fileChange(e) {
      const file = e.target.files[0];
      if (file) {
        const mb = file.size / (1024 * 1024);
        if (mb > 5) {
          this.$message({
            message: "文件不能超过5M，请重新上传！",
            type: "warning",
          });
          return;
        }
        const formData = new FormData();
        formData.append("file", file);
        fileService.upload(formData, this.fileCategory).then((res) => {
          if (res.status == 200) {
            this.confirmForm.fileCode = res.data;
            const pos = this.$refs.fileInput.value.lastIndexOf("\\");
            this.confirmForm.fileName = this.$refs.fileInput.value.substring(
              pos + 1
            );
          } else {
            this.$errorTip(res.message);
          }
        });
      }
    },
    removeFile() {
      this.$refs.fileInput.value = "";
      this.confirmForm.fileCode = "";
      this.confirmForm.fileName = "";
    },
    confirmAlarm() {
      this.$refs.confirmForm.validate(async (valid) => {
        if (valid) {
          if (this.confirmForm.fileCode) {
            await fileService.confirmUpload(this.confirmForm.fileCode);
          }
          alarmService.confirmAlarm(this.confirmForm).then((res) => {
            if (res.status === 200) {
              this.$message({
                message: "留言成功",
                type: "success",
              });
              this.dialogConfirmVisible = false;
            } else {
              this.$errorTip(res.message);
            }
          });
        } else {
          return false;
        }
      });
    },
    async deleteAlarm(ids) {
      const { action } = await this.$commonHiteConfirm({ text: "确认删除吗?" });
      if (action === "cancel") return;

      const { success, data, message } = await deleteAlarm({ ids });

      if (success) {
        this.$deleteInfo(data);
        this.$refs.alarmHistoryTable.reloadData();
      } else {
        this.$errorTip(`删除失败:${message}`);
      }
    },
    singleDel(row) {
      this.deleteAlarm([row.id]);
    },
    openAlarmDetailDialog(args = {}) {
      const { item = {} } = args;
      const { id } = item;
      this.alarmDetailDialogCfg.visible = true;
      this.alarmDetailDialogCfg.id = id;
    },
    closeAlarmDetailDialog() {
      this.alarmDetailDialogCfg = getAlarmDetailDialogCfg();
    },
  },
};
</script>

<style lang="scss" scoped>
.dialog-wrapper {
  padding: 10px 26px 10px 26px;
  ::v-deep .chart-body {
    position: relative;
    min-height: 150px;
    max-height: 450px;
    overflow: auto;
  }
}
</style>
