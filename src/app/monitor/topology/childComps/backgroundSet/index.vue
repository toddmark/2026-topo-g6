<template>
<hite-dialog title="背景" :visible.sync="dialogVisible" width="50%" @close="dialogVisible = false">
    <div class="background-set-content">
      <hite-form :inline="true">
        <hite-form-item label="形式">
          <hite-select class="select" v-model="bgType" @change="changeUploadCategory">
            <el-option label="图片" value="0"></el-option>
            <el-option label="纯色" value="1"></el-option>
            <el-option label="浮动背景" value="2"></el-option>
          </hite-select>
        </hite-form-item>
        <hite-form-item label="模式" v-if="bgType === '0'">
          <hite-select class="select" v-model="bgStyle">
            <el-option label="填充" value="0"></el-option>
            <el-option label="适应" value="1"></el-option>
            <el-option label="拉伸" value="2"></el-option>
            <el-option label="平铺" value="3"></el-option>
            <el-option label="居中" value="4"></el-option>
          </hite-select>
        </hite-form-item>
        <hite-form-item class="bg-upload" label="上传背景" v-if="['0','2'].includes(bgType)">
          <el-link style="position: relative; top: 1px" type="primary" @click="openUpload">点击上传</el-link>
          <input type="file" ref="fileInput" style="display: none" @change="uploaded" accept=".png,.jpg,.svg" />
          <span class="uploadBg-text-info">(支持png、jpg、svg格式，建议分辨率：1920*1080)</span>
        </hite-form-item>
        <hite-form-item label="颜色" v-if="bgType === '1'">
          <hite-color-picker v-model="backgroundSet.color" show-alpha popper-class="bg-set-popper" class="bg-set-picker"
            @change="renderBackgroundImg"></hite-color-picker>
        </hite-form-item>
      </hite-form>
      <BgImgListVue v-if="bgType === '0'" v-model="backgroundSet.bgImg" :imgList="bgImgList" @change="changeImg"
        @refresh="getTopologyBg"
        :selectedFloatImgList="selectedFloatImgList"
      />
      <BgImgListVue v-if="bgType === '2'" :category="uploadCategory" v-model="backgroundSet.floatImg.img"
        :imgList="floatImgList" @change="changeImg" @refresh="getTopologyBg('topology.floatBg')"
        :selectedFloatImgList="selectedFloatImgList"
      />
      <div class="selected-list" v-if="bgType === '2' && selectedFloatImgList.length > 0">
        <p>已选背景</p>
        <el-upload class="background-set-upload-list" action="https://jsonplaceholder.typicode.com/posts/" :on-remove="handleRemove"
          :file-list="selectedFloatImgList">
        </el-upload>
      </div>
    </div>
    <!-- <el-tabs
      v-model="currentTab"
      class="background-set"
      tab-position="left"
      @tab-click="tabClick"
    >
      <el-tab-pane label="背景" name="bg">
        <div class="tab-content">
          <el-form :inline="true">
            <el-form-item label="纯色背景">
              <hite-switch v-model="backgroundSet.usePureColor"> </hite-switch>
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
    </el-tabs> -->
    <span slot="footer" class="dialog-footer">
      <hite-button @click="dialogVisible = false" type="plain">取消</hite-button>
      <hite-button @click="confirm">确认</hite-button>
    </span>
  </hite-dialog>
</template>

<script>
import iconService from "@/api/icon/iconService.js";
import BgImgListVue from "./BgImgList.vue";
import { floatBg } from "../../constant.js";
import { uniqueId } from "lodash";

const imgCategory = {
  bg: "topology.bg",
  float: "topology.floatBg",
};

export default {
  name: "BackgroundSet",
  props: ["value", "renderBackgroundImg", "renderFloatImg"],
  components: {
    BgImgListVue,
  },
  data() {
    return {
      dialogVisible: false,
      uploadCategory: imgCategory.bg,
      bgImgList: [],
      floatImgList: [],
      backgroundSet: {
        bgImg: "",
        floatImg: {
          img: "",
        },
      },
      currentTab: "bg",
      bgType: "0",
      bgStyle: "0",
      imgCategory,
      selectedFloatImgList: [],
    };
  },
  watch: {
    value(newValue, oldValue) {
      this.backgroundSet = JSON.parse(JSON.stringify(newValue));
    },
    dialogVisible(newValue) {
      if (newValue) {
        this.getTopologyBg();
      } else {
        this.selectedFloatImgList = [];
      }
    },
    backgroundSet: {
      handler(newVal) {
        // this.$emit("renderBackgroundImg", newVal);
      },
      deep: true,
    },
    bgType(newVal) {
      this.backgroundSet.usePureColor = newVal === "1";
    },
    bgStyle(newVal) {
      let bgStyle = "";
      switch (newVal) {
        case "0":
          // 填充
          bgStyle =
            "background-size: cover; background-repeat: no-repeat;background-position: 0 0;";
          break;
        case "1":
          // 适应;
          bgStyle =
            "background-size: contain;background-repeat: no-repeat;background-position: 0 0;";
          break;
        case "2":
          // 拉伸;
          bgStyle =
            "background-size: 100% 100%;background-repeat: no-repeat;background-position: center;";
          break;
        case "3":
          // 平铺;
          bgStyle =
            "background-size: auto;background-repeat: repeat;background-position: 0 0;";
          break;
        case "4":
          // 居中;
          bgStyle =
            "background-size: auto;background-repeat: no-repeat;background-position: center;";
          break;
      }
      this.backgroundSet.bgStyle = bgStyle;
    },
  },

  mounted() { },

  methods: {
    getTopologyBg(type) {
      // this.bgType = this.backgroundSet.usePureColor ? "1" : "0";
      const whichType = type || this.uploadCategory;
      iconService.queryIconList(whichType).then((res) => {
        if (res.data) {
          if (whichType === imgCategory.bg) {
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

        const fileTypes = ["image/jpeg", "image/png", "image/svg+xml"];
        if (!fileTypes.includes(file.type)) {
          this.$message({
            message: "文件格式不正确，请重新上传！",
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
    changeUploadCategory(val) {
      switch (val) {
        case "0":
          this.uploadCategory = this.imgCategory.bg;
          this.selectedFloatImgList = [];
          this.backgroundSet.floatImg = this.selectedFloatImgList;
          break;
        case "2":
          this.uploadCategory = this.imgCategory.float;
          break;
      }
      this.getTopologyBg();
    },
    openUpload() {
      this.$refs.fileInput.click();
    },
    changeImg(item) {
      const { code, fileName } = item;
      switch (this.uploadCategory) {
        case this.imgCategory.bg:
          this.backgroundSet.bgImg = code;
          break;
        case this.imgCategory.float:
          const isExist = this.selectedFloatImgList.some(item => item.name.includes(fileName));
          if (!isExist) {
            this.selectedFloatImgList.push({
              id: code.substr(0, 4) + `_${uniqueId('whatever')}_${floatBg}`,
              img: code,
              label: fileName,
              name: fileName,
              x: 0,
              y: 0,
            })
          }
          break;
      }
    },
    tabClick(val) {
      if (this.currentTab === 'bg') {
        this.getTopologyBg("topology.floatBg");
        this.uploadCategory = this.imgCategory.bg;
      } else if (this.currentTab === "float") {
        this.getTopologyBg("topology.floatBg");
        this.uploadCategory = this.imgCategory.float;
      }
    },
    confirm() {
      this.dialogVisible = false;
      if (this.backgroundSet.floatImg instanceof Array) {
        this.backgroundSet.floatImg.push(...this.selectedFloatImgList);
      } else {
        this.backgroundSet.floatImg = this.selectedFloatImgList;
      }
      this.selectedFloatImgList = [];
      this.$emit("renderBackgroundImg", this.backgroundSet);
      this.$emit("renderFloatImg", this.backgroundSet.floatImg);
    },

    handleRemove(file, fileList) {
      this.selectedFloatImgList = fileList;
    }
  },
};
</script>

<style lang="scss" scoped>
.bg-set-picker {
  position: relative;
  top: 6px;

  ::v-deep .el-color-picker__trigger {
    width: 180px;
  }

  ::v-deep .el-icon-arrow-down {
    display: none;
  }
}

.background-set-content {
  padding: 20px;

  .select {
    width: 100px;
  }
}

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

.uploadBg-text-info {
  position: relative;
  top: 2px;
  color: var(--basic-font-color);
}
.selected-list {
  margin-top: 20px;
  color:var(--basic-font-color);
}
</style>
<style lang="scss">
.selected-list {
  .el-upload-list__item {
    &:hover {
      background-color: var(--basic-bg-color);
    }
  }
  .el-upload-list__item-name {
    color:var(--basic-font-color);
  }
}
.bg-set-popper {
  .el-color-dropdown__link-btn {
    display: none;
  }
}
.background-set-upload-list {
  .el-upload.el-upload--text {
    display: none;
  }
  .el-upload-list__item {
    .el-icon-close-tip {
      opacity: 0;
      display: none;
    }
  }
}
.bg-upload {
  color: var(--basic-font-color);
}
</style>
