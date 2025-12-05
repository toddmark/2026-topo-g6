<template>
  <div>
    <!-- -->
    <hite-row>
      <hite-col :span="12">
        <main class="content">
          <hite-collapse>
            <hite-collapse-item title="数据备份" name="1">
              <hite-form
                :model="backupForm"
                :rules="backupFormRules"
                label-position="right"
                label-width="120px"
                class="form-content"
              >
                <hite-form-item label="备份项" props="backupOptions">
                  <el-checkbox-group
                    v-model="backupForm.checkOptions"
                    style="width: 20px"
                  >
                    <el-checkbox
                      class="check-item"
                      v-for="item in backupOptions"
                      :label="item.value"
                      :key="item.value"
                      :disabled="item.disabled"
                      >{{ item.label }}
                    </el-checkbox>
                  </el-checkbox-group>
                </hite-form-item>
                <div aria-placeholder="placeholder" style="height: 74px"></div>
                <hite-form-item>
                  <hite-button type="primary"
                    v-permission="['system:data_backup:export']"
                  @click="backup">备份</hite-button>
                </hite-form-item>
                <el-divider></el-divider>
                <hite-form-item label="状态">
                  <p class="backup-status">
                    <template v-if="!backupStatus.lastFile"> -- </template>
                    <template v-else>
                      <span
                        :class="[
                          'text',
                          {
                            success: backupStatus.status == 1,
                            error: backupStatus.status == 2,
                          },
                        ]"
                        >{{ statusEnum[backupStatus.status] }}</span
                      >
                      <span class="file">🗎{{ backupStatus.lastFile }}</span>
                      <el-link type="primary" @click="clickDown">下载</el-link>
                    </template>
                  </p>
                </hite-form-item>
              </hite-form>
            </hite-collapse-item>
          </hite-collapse>
        </main>
      </hite-col>
      <hite-col :span="12">
        <main class="content">
          <hite-collapse>
            <hite-collapse-item title="数据导入" name="1">
              <hite-form
                :model="backupForm"
                :rules="backupFormRules"
                label-position="right"
                label-width="120px"
                class="form-content"
              >
                <hite-form-item label="备份文件" props="backupOptions">
                  <p class="backup-status">
                    <span>
                      <span
                        ><el-link type="primary" @click="openUpload"
                          >点击</el-link
                        >上传附件</span
                      >
                      <span v-if="file" class="file">{{ file.name }}</span>
                      <input
                        type="file"
                        ref="fileInput"
                        style="display: none"
                        @change="uploaded"
                        accept=".hbk"
                      />
                    </span>
                  </p>
                </hite-form-item>

                <hite-form-item
                  label="导入内容"
                  props="backupOptions"
                  style="height: 112px"
                >
                  <el-checkbox-group
                    v-model="backupForm.importCheckOptions"
                    style="width: 20px"
                  >
                    <el-checkbox
                      class="check-item"
                      v-for="item in backupForm.importOptions"
                      :label="item.value"
                      :key="item.value"
                      :disabled="item.disabled"
                      >{{ item.label }}
                    </el-checkbox>
                  </el-checkbox-group>

                  <i v-if="backupForm.importOptions.length === 0"
                    >(请先选择文件)</i
                  >
                </hite-form-item>
                <hite-form-item label="清空原数据">
                  <el-switch
                    v-model="backupForm.clearData"
                    active-text="启用"
                    inactive-text="停用"
                  />
                </hite-form-item>
                <hite-form-item>
                  <hite-button
                    type="primary"
                    @click="clickImport"
                    :disabled="importTimer !== null"
                    v-permission="['system:data_backup:import']"
                    >导入</hite-button
                  >
                </hite-form-item>
                <el-divider></el-divider>
                <hite-form-item label="导入进度">
                  <el-progress
                    v-if="importProcess > 0"
                    :text-inside="true"
                    :stroke-width="24"
                    :percentage="importProcess"
                    status="success"
                  ></el-progress>
                  <span v-else class="unstart">未开始</span>
                </hite-form-item>
              </hite-form>
            </hite-collapse-item>
          </hite-collapse>
        </main>
      </hite-col>
    </hite-row>
    <hite-beeper
      id="backupTopic"
      topics="data_backup"
      @beep="topicBackup"
    ></hite-beeper>
    <hite-beeper
      v-if="uuid"
      :id="topicsUUID"
      :topics="topicsUUID"
      @beep="topicImport"
    ></hite-beeper>
  </div>
</template>

<script>
import backupService from "@/api/systemSetting/database/backupService.js";
import { error } from "shelljs";
const watchOptions = (newVal, oldVal) => {
  // 取消资源或者角色时，如果选中了拓扑图，那么也要取消，角色同理
  if (!newVal.includes("resource") || !newVal.includes("role")) {
    if (oldVal.includes("topology")) {
      if (newVal.includes("topology")) {
        newVal.splice(newVal.indexOf("topology"), 1);
      }
    }
    if (oldVal.includes("role")) {
      if (newVal.includes("role")) {
        newVal.splice(newVal.indexOf("role"), 1);
      }
    }
    // 当选中拓扑图时，自动选中资源和角色
    if (newVal.includes("topology")) {
      newVal.push("resource");
      newVal.push("role");
    }
  }
  // 当选中角色时，自动选中资源和拓扑图
  if (newVal.includes('role')) {
    if (!newVal.includes("resource")) {
      newVal.push("resource");
    }
    if (!newVal.includes("topology")) {
      newVal.push("topology");
    }
  }
  // 当选中账户时，自动选中资源和拓扑图角色
  if (newVal.includes('account')) {
    if (!newVal.includes('resource')) {
      newVal.push('resource')
    }
    if (!newVal.includes('topology')) {
      newVal.push('topology')
    }
    if (!newVal.includes('role')) {
      newVal.push('role')
    }
  }
  return newVal;
};

export default {
  name: "HportalThalesIndex",

  computed: {
    topicsUUID() {
      return `data_backup_${this.uuid}`;
    },
  },
  watch: {
    "backupForm.checkOptions": (newVal, oldVal) => {
      return watchOptions(newVal, oldVal);
    },
    "backupForm.importCheckOptions": (newVal, oldVal) => {
      return watchOptions(newVal, oldVal);
    },
  },
  data() {
    return {
      backupOptions: [
        // { value: "1", label: "访问凭据", disabled: true },
        // { value: "resource", label: "资源" },
        // { value: "topology", label: "拓扑图" },
        // { value: "role", label: "账户" },
        // { value: "account", label: "角色" },
      ],
      backupForm: {
        checkOptions: [],
        importOptions: [],
        importCheckOptions: [],
        clearData: true,
      },
      backupStatus: {
        lastFile: null,
        status: "", // 0：执行中，1：成功，2：失败
        recordId: null,
      },
      statusEnum: {
        0: "执行中",
        1: "成功",
        2: "失败",
      },
      backupFormRules: {
        backupOptions: [
          { required: true, message: "不能为空", trigger: "blur" },
        ],
        protocol: [{ required: true, message: "不能为空", trigger: "blur" }],
      },
      file: null,
      uuid: null,
      importProcess: 0,
      importTimer: null,
    };
  },

  mounted() {
    this.init();
  },

  methods: {
    init() {
      // 1. 获取默认数据
      backupService.getBackupItems().then((res) => {
        this.backupOptions = res.data.map((item) => ({
          value: item.item,
          label: item.label,
        }));
        this.backupForm.checkOptions = res.data.map((item) => item.item);

        // 2. 获取最后一次备份状态
        this.getLastFile();
      });
    },
    getLastFile() {
      backupService.getLastBackupItem().then((res) => {
        if (res.data.id) {
          this.backupForm.checkOptions = res.data.itemList;
          this.backupStatus = {
            lastFile: res.data.fileName,
            status: res.data.status,
            recordId: res.data.id,
          };
        }
      });
    },
    backup() {
      backupService
        .backupStart({ itemList: this.backupForm.checkOptions })
        .then((res) => {
          if (res.status === 200) {
            this.$message.success("备份成功");
          } else {
            this.$errorTip(res.message);
          }
        });
    },
    openUpload() {
      this.$refs.fileInput.click();
    },

    uploaded(e) {
      const file = e.target.files[0];
      if (file) {
        const mb = file.size / (1024 * 1024);
        if (mb > 10) {
          this.$message({
            message: "文件不能超过10M，请重新上传！",
            type: "warning",
          });
          return;
        }

        if (!file.name.includes(".hbk")) {
          this.$message({
            message: "文件格式不正确，请重新上传！",
            type: "warning",
          });

          return;
        }
        this.file = file;
        const formData = new FormData();
        formData.append("file", this.file);
        backupService.importFileAnalysis(formData).then((res) => {
          if (res.status === 200) {
            this.importProcess = 0;
            this.backupForm.importOptions = [];
            this.backupForm.importCheckOptions = [];
            this.$message.success("文件解析成功");
            const contentKeys = Object.keys(res.data.contentInfo);
            this.backupForm.importOptions = structuredClone(
              this.backupOptions
            ).filter((item) => contentKeys.includes(item.value));
            this.backupForm.importCheckOptions = contentKeys;
            contentKeys.forEach((item) => {
              const currentOption = this.backupForm.importOptions.find(
                (i) => i.value === item
              );
              currentOption.label = `${currentOption.label}(${res.data.contentInfo[item]})`;
            });
          }
        });
      }
    },

    clickDown() {
      backupService
        .downloadBackupFile(this.backupStatus.recordId)
        .then((res) => {
          this.$message.success("下载成功");
        });
    },

    clickImport() {
      if (this.backupForm.importCheckOptions.length === 0) {
        this.$message.error("请选择导入内容");
        return;
      }
      if (!this.file) {
        this.$message.error("请选择文件");
        return;
      }
      const formData = new FormData();
      formData.append("file", this.file);
      backupService
        .importBackup(
          formData,
          this.backupForm.clearData,
          this.backupForm.importCheckOptions
        )
        .then((res) => {
          if (res.status === 200) {
            this.uuid = res.data.uuid;
            this.importProcess = 0;
            this.importTimer = setInterval(() => {
              this.importProcess++;
              if (this.importProcess === 99) {
                this.importProcess = 100;
                clearInterval(this.importTimer);
              }
            }, 1000);
          } else {
            this.$errorTip(res.message);
          }
        });
    },
    topicBackup(e) {
      if (e.data_backup) {
        this.getLastFile();
      }
    },
    topicImport(e) {
      try {
        const content = e[this.topicsUUID];
        const maxProcess = Math.max(...content);
        if (!isNaN(maxProcess)) {
          if (maxProcess > this.importProcess) {
            if (maxProcess > 95) {
              clearInterval(this.importTimer);
              this.importTimer = null;
            }
            this.importProcess = maxProcess;
          }
        } else {
          clearInterval(this.importTimer);
          this.importProcess = 0;
          this.importTimer = null;
          this.$message.error("导入失败!");
        }
      } catch (error) {
        clearInterval(this.importTimer);
        this.importProcess = 0;
        this.importTimer = null;
        this.$message.error("导入失败!");
      }
    },
  },
};
</script>
<style lang="scss" scoped>
.content {
  padding: 8px;
}
.check-item {
  display: block;
}
.backup-status {
  position: relative;
  top: 2px;
}
.text {
  margin-right: 20px;
  &.success {
    color: #339f28;
  }
  &.error {
    color: #ff0000;
  }
}
.form-content {
  margin-top: 20px;
}
.unstart {
  position: relative;
  top: 2px;
}
</style>
