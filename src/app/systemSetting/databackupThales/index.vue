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
              >
                <hite-form-item label="备份项" props="backupOptions">
                  <el-checkbox-group v-model="backupForm.backupOptions">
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
                <hite-form-item label="操作">
                  <hite-button type="primary" @click="backup">备份</hite-button>
                </hite-form-item>
                <div aria-placeholder="placeholder" style="height: 32px"></div>
                <el-divider></el-divider>
                <hite-form-item label="状态">
                  <p class="backup-status">
                    <span class="text success">完成</span>
                    <span class="file">🗎数据备份_2025_05_22_10:22:02.rar</span>
                    <el-link type="primary">下载</el-link>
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
              >
                <hite-form-item label="备份文件" props="backupOptions">
                  <p class="backup-status">
                    <span>
                      <span v-if="!file"><el-link  type="primary" @click="openUpload">点击</el-link>上传附件</span>
                      <span v-else class="file">{{ file.name }}</span>
                      <input
                        type="file"
                        ref="fileInput"
                        style="display: none"
                        @change="uploaded"
                        accept=".topology"
                      />
                    </span>
                  </p>
                </hite-form-item>

                <hite-form-item label="导入内容" props="backupOptions">
                  <el-checkbox-group v-model="backupForm.importOptions">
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
                <hite-form-item label="操作">
                  <hite-button type="primary" @click="backup">导入</hite-button>
                </hite-form-item>
                <el-divider></el-divider>
                <hite-form-item label="导入进度">
                  <el-progress
                    :text-inside="true"
                    :stroke-width="24"
                    :percentage="57"
                    status="success"
                  ></el-progress>
                </hite-form-item>
              </hite-form>
            </hite-collapse-item>
          </hite-collapse>
        </main>
      </hite-col>
    </hite-row>
  </div>
</template>

<script>
export default {
  name: "HportalThalesIndex",

  data() {
    return {
      backupOptions: [
        // { value: "1", label: "访问凭据", disabled: true },
        { value: "2", label: "资源" },
        { value: "3", label: "拓扑图" },
        { value: "4", label: "账户" },
        { value: "5", label: "角色" },
      ],
      backupForm: {
        backupOptions: ["2", "3", "4", "5"],
        importOptions: [],
      },
      backupFormRules: {
        backupOptions: [
          { required: true, message: "不能为空", trigger: "blur" },
        ],
        protocol: [{ required: true, message: "不能为空", trigger: "blur" }],
      },
      file: null,
    };
  },

  mounted() {},

  methods: {
    backup() {},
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

        if (!file.name.includes(".topology")) {
          this.$message({
            message: "文件格式不正确，请重新上传！",
            type: "warning",
          });

          return;
        }
        this.file = file;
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
}
</style>
