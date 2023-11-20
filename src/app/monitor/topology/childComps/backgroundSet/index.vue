<template>
  <el-dialog title="背景设置" :visible.sync="dialogVisible" width="55%">
    <el-tabs
      v-model="currentTab"
      class="background-set"
      tab-position="left"
      @tab-click="tabClick"
    >
      <el-tab-pane label="背景" name="bg">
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
          <BgImgListVue
            v-model="backgroundSet.bgImg"
            :imgList="bgImgList"
            @change="changeImg"
            @refresh="getTopologyBg"
          />
        </div>
      </el-tab-pane>
      <el-tab-pane label="地图" name="float">
        <div class="tab-content">
          <BgImgListVue
            v-model="backgroundSet.floatImg.img"
            :imgList="floatImgList"
            @change="changeImg"
            @refresh="getTopologyBg('topology.floatBg')"
          />
        </div>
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
import BgImgListVue from "./BgImgList.vue";

export default {
  name: "BackgroundSet",
  props: ["value"],
  components: {
    BgImgListVue,
  },
  data() {
    return {
      dialogVisible: false,
      uploadCategory: "topology.bg",
      bgImgList: [],
      floatImgList: [],
      backgroundSet: {
        bgImg: "",
        floatImg: {
          img: "",
        },
      },
      currentTab: "bg",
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
    getTopologyBg(type) {
      const whichType = type || this.uploadCategory;
      iconService.queryIconList(whichType).then((res) => {
        if (res.data) {
          if (whichType === "topology.bg") {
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
    changeImg(item) {
      const { code, fileName } = item;
      if (this.currentTab === "bg") {
        this.backgroundSet.bgImg = code;
      } else if (this.currentTab === "float") {
        this.$emit("renderFloatImg", { img: code, label: fileName });
        this.backgroundSet.floatImg.img = code;
        this.backgroundSet.floatImg.label = fileName;
      }
    },
    tabClick(val) {
      if (this.currentTab === "float") {
        this.getTopologyBg("topology.floatBg");
      }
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
</style>
