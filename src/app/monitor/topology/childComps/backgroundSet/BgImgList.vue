<template>
  <div class="imglist-container">
    <el-radio
      v-if="category !== 'topology.floatBg'"
      key="no-img"
      v-model="stateValue"
      label=""
      @change="change({code: ''})"
    >
      <div class="img-item">
      <p  class="img-filename">无图片</p>
      </div>
    </el-radio>
    </el-radio>
    <el-radio
      v-for="item in imgList"
      :key="item.code"
      v-model="stateValue"
      :label="item.code"
      :disabled="backgroundSet.usePureColor"
      @change="change(item)"
    >
      <div
        class="img-item"
        :style="`background-image: url(ops/api/v1/icon/download/${item.code});`"
      >
        <i
          class="el-icon-circle-close img-close"
          @click="deleteImg(item.code)"
        />
        <p class="img-filename" :title="item.fileName">
          {{
            item.fileName.length > 20
              ? `${item.fileName.substring(0, 8)}...${item.fileName.substring(
                  item.fileName.length - 8
                )}`
              : item.fileName
          }}
        </p>
      </div>
    </el-radio>
  </div>
</template>

<script>
import iconService from "@/api/icon/iconService";
export default {
  name: "BgImgList",
  props: ["imgList", "value", "category"],
  data() {
    return {
      backgroundSet: {},
      stateValue: this.value || "",
    };
  },

  watch: {
    value(newVal) {
      if (!newVal) {
        newVal = "";
      }
      this.stateValue = newVal;
    },
  },

  mounted() {},

  methods: {
    change(item) {
      this.$emit("change", item);
    },
    deleteImg(code) {
      this.$hiteConfirm("确认删除吗?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then((res) => {
        iconService.deleteIcon(code).then((res) => {
          if (res.status === 200) {
            this.$message.success(res.message);
            this.change({ code: "" });
          } else {
            // this.$message.error(res.message);
            this.$errorTip(res.message);
          }
          this.$emit("refresh");
        });
      });
    },
  },
};
</script>

<style lang="scss" scoped>
.imglist-container {
  display: flex;
  flex-wrap: wrap;
  .img-item {
    position: relative;
    margin-bottom: 20px;
    width: 200px;
    height: 120px;
    border: 1px solid #eff1f4;
    border-radius: 4px;
    background-size: contain;
    background-repeat: no-repeat;
    background-position: center;
    &:hover {
      border: 1px solid #409eff;
      .img-close {
        display: block;
      }
    }
    .img-close {
      display: none;
      position: absolute;
      right: 4px;
      top: 4px;
      font-size: 30px;
      color: #ef696c;
    }
  }
  .img-filename {
    width: 167px;
    overflow: hidden;
    text-overflow: ellipsis;
    position: relative;
    top: 127px;
    left: 15px;
    color: var(--text-color);
    padding-bottom: 4px;
  }
  ::v-deep .el-radio__input {
    position: relative;
    top: 144px;
  }
}
</style>
