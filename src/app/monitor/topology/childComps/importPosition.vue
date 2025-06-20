
<template>
  <div>
  <hite-dialog
    title="导入"
    :visible.sync="dialogVisible" width="420px"
    @close="resetDialog"
  >
    <div class="main-content">
      <hite-form :inline="true">
        <hite-form-item label="选择拓扑图备份文件">
          <el-link
            v-if="!file"
            style="position: relative; top: 1px"
            type="primary"
            @click="openUpload"
            >点击上传</el-link
          >
          <el-link
            v-else
            style="position: relative; top: 1px"
            type="primary"
            :underline="false"
            disabled
            >{{file.name}}</el-link
          >
          <input
            type="file"
            ref="fileInput"
            style="display: none"
            @change="uploaded"
            accept=".topology"
          />
          <!-- <span class="uploadBg-text-info"
            >(仅支持.topology格式)</span
          > -->
        </hite-form-item>
      </hite-form>
    </div>
    <span slot="footer" class="dialog-footer">
      <hite-button @click="resetDialog" type="plain"
        >取消</hite-button
      >
      <hite-button @click="confirm">确认</hite-button>
    </span>
  </hite-dialog>

  <hite-dialog
    title="提示"
    :visible.sync="showResultDialog"
    width="520px"
    @close="showResultDialog = false"
  >
    <div class="main-content">
      <p class="result-text">
        拓扑图位置还原成功：<span class="success-text">{{result.successCount}}</span>条；失败：<span class="fail-text">{{result.failCount}}</span>条
      </p>
      <p v-if="result.errorMsg.length > 0">失败信息：<br/>
        <span class="block-msg" v-for="(item, index) in result.errorMsg">&emsp;{{item}}&emsp;<br v-if="index % 2 !== 0"/></span>
      </p>
    </div>
    <span slot="footer" class="dialog-footer">
      <hite-button @click="showResultDialog = false">确认</hite-button>
    </span>
  </hite-dialog>
  </div>
</template>
<script>
import { importPosition } from "@/api/topology";
export default {
  name: "importPosition",
  props: {
    currentTopoId: null,
    refreshTopo: Function,
  },
  data() {
    return {
      dialogVisible: false,
      file: null,
      showResultDialog: false,
      result: {
        successCount: 0,
        failCount: 0,
        errorMsg: [],
      },
    };
  },
  methods: {
    openDialog() {
      this.dialogVisible = true;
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

        if (!file.name.includes('.topology')) {
          this.$message({
            message: "文件格式不正确，请重新上传！",
            type: "warning",
          });

          return;
        }
        this.file = file;
      }
    },

    confirm() {
      if (!this.file) {
        this.$message({
          message: "请上传文件！",
          type: "warning",
        });
        return;
      }
      const formData = new FormData();
      formData.append("file", this.file);
      importPosition(this.currentTopoId, formData).then((res) => {
        if (res.status == 200) {
          this.resultShow();
          this.result = res.data;
        } else {
          this.$error("上传失败", res);
        }
      });
    },

    resultShow(){
      this.$emit('refreshTopo');
      this.showResultDialog = true;
      this.resetDialog();
    },
    resetDialog () {
      this.dialogVisible = false;
      this.file = null;
      this.result = {
        successCount: 0,
        failCount: 0,
        errorMsg: [],
      };
    }
  },
};

</script>
<style lang="scss" scoped>
.main-content {
  padding: 20px;
  color: var(--basic-font-color);
  .success-text {
    color: #339F28;
  }
  .fail-text {
    color: #EC3F3F;
  }
  .block-msg {
    display: inline-block;
    width: 220px;
  }
}

</style>
