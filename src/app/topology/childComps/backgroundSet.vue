<template>
  <el-dialog title="背景设置" :visible.sync="dialogVisible" width="60%">
    <el-tabs class="background-set" tab-position="left">
      <el-tab-pane label="背景">
        <div class="tab-content">
          <el-form :inline="true">
            <el-form-item label="纯色背景">
              <el-switch v-model="backgroundSet.usePureColor"> </el-switch>
            </el-form-item>
            <el-form-item label="选择颜色">
              <el-color-picker
                class="color-picker"
                v-model="backgroundSet.color"
                show-alpha
              ></el-color-picker>
            </el-form-item>
          </el-form>
          <div class="imglist-container">
            <el-radio
              v-for="item in bgImgList"
              v-model="backgroundSet.bgImg"
              :label="item.code"
              :disabled="backgroundSet.usePureColor"
            >
              <div
                class="img-item"
                :style="`background-image: url(/ops/api/v1/icon/download/${item.code});`"
              >
                <p class="img-filename" :title="item.fileName">
                  {{
                    item.fileName.length > 20
                      ? `${item.fileName.substring(
                          0,
                          8
                        )}...${item.fileName.substring(
                          item.fileName.length - 8
                        )}`
                      : item.fileName
                  }}
                </p>
              </div>
            </el-radio>
          </div>
        </div>
      </el-tab-pane>
      <el-tab-pane label="地图">
        <div class="tab-content">开发中。。。</div>
      </el-tab-pane>
      <el-tab-pane label="上传">
        <div class="tab-content">
          <el-form label-width="80px" class="upload-form">
            <el-form-item label="上传目标">
              <el-select :value="uploadCategory" @change="changeSelect">
                <el-option value="topology.bg" label="背景" />
                <el-option value="topology.floatBg" label="地图" />
              </el-select>
            </el-form-item>
            <el-form-item label="选择文件">
              <el-link type="primary" @click="openUpload">点击上传</el-link>
              <input
                type="file"
                ref="fileInput"
                style="display: none"
                @change="uploaded"
              />
            </el-form-item>
          </el-form>
        </div>
      </el-tab-pane>
    </el-tabs>
    <span slot="footer" class="dialog-footer">
      <el-button @click="dialogVisible = false">关闭</el-button>
    </span>
  </el-dialog>
</template>

<script>
import iconService from "@/api/icon/iconService.js";

export default {
  name: "BackgroundSet",
  props: ["value"],
  data() {
    return {
      dialogVisible: false,
      backgroundSet: {},
      uploadCategory: "topology.bg",
      bgImgList: [],
      floatImgList: [],
    };
  },
  watch: {
    value(newValue, oldValue) {
      this.backgroundSet = newValue;
    },
    dialogVisible(newValue) {
      if (newValue) {
        this.getTopologyBg();
      }
    },
  },

  mounted() {},

  methods: {
    getTopologyBg() {
      iconService.queryIconList(this.uploadCategory).then((res) => {
        if (res.data) {
          if (this.uploadCategory === "topology.bg") {
            this.bgImgList = res.data.rows;
          } else {
            this.floatImgList = res.data.rows;
          }
        }
      });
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
        const formData = new FormData();
        formData.append("file", file);
        iconService.upload(formData, this.uploadCategory, true).then((res) => {
          if (res.status == 200) {
            this.$success("上传成功", res);
            this.getTopologyBg();
          } else {
            this.$error("上传失败", res);
          }
        });
      }
    },
    changeSelect(val) {
      this.uploadCategory = val;
    },
    openUpload() {
      this.$refs.fileInput.click();
    },
  },
};
</script>

<style lang="scss" scoped>
.background-set {
  height: 500px;
}
.color-picker {
  position: relative;
  top: 2px;
}
.tab-content {
  padding-top: 20px;
  padding-left: 16px;
  height: 500px;
  overflow: auto;
}
.upload-form {
  width: 400px;
}
.imglist-container {
  display: flex;
  flex-wrap: wrap;
  .img-item {
    margin-bottom: 20px;
    width: 200px;
    height: 120px;
    border: 1px solid #eff1f4;
    border-radius: 4px;
    background-size: contain;
    background-repeat: no-repeat;
    background-position: center;
  }
  .img-filename {
    width: 167px;
    overflow: hidden;
    text-overflow: ellipsis;
    position: relative;
    top: 127px;
    left: 15px;
    color: var(--text-color);
    height: 15px;
  }
  ::v-deep .el-radio__input {
    position: relative;
    top: 144px;
  }
}
</style>
