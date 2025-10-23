<template>
  <el-popover
    popper-class="imgSetting-container"
    placement="bottom-start"
    :width="popoverWidth"
    v-model="show"
    trigger="click"
    :disabled="disabled"
    @hide="hidePopover"
  >
    <div class="title">
      <a @click="openUpload">上传</a>
      <!-- <a @click="confirmSelect" :class="[{ active: select != '' }, 'syscomfirm']"
        v-if="codeList && codeList.length > 0">确认</a> -->
    </div>
    <form ref="fileform" style="display: none">
      <input type="file" ref="fileInput" :accept="accept" @change="uploaded" />
    </form>
    <div class="main">
      <div class="main-pic">
        <div
          v-for="item in codeList"
          :key="item"
          class="pic-frame"
          :style="
            'width:' +
            imgSize +
            'px;height:' +
            imgSize +
            'px; padding:' +
            Math.ceil(imgSize / 7) +
            'px;'
          "
          :class="{ active: select == item, 'pic-frame-svg-icon': ifSvgIcon }"
          @click="(e) => onSelect(item, e)"
        >
          <hite-img :code="item" :key="item" />
          <div class="pic-frame-delete" @click.stop="deletePic(item)">
            <svg-icon class="icon-item white-close" icon-class="white-close" />
          </div>
        </div>
      </div>
    </div>
    <template slot="reference">
      <slot name="img-cover">
        <div
          class="img-cover-box"
          :class="[imgCoverBoxCls]"
          :style="{ width: wh + 'px', height: wh + 'px' }"
        >
          <template v-if="!!icon">
            <div class="img-container" style="height: 100%; width: 100%">
              <hite-img :code="icon" class="main-icon" :svg2Base64="svg2Base64" />
            </div>
          </template>
          <template v-else>
            <div class="img-noImg" style="height: 100%; width: 100%">
              <slot name="blank"></slot>
            </div>
          </template>
          <div class="img-cover" @click.stop="deleteImg" v-if="!disabled && showDel">
            <svg-icon class="icon-item white-close" icon-class="white-close" />
          </div>
        </div>
      </slot>
    </template>
  </el-popover>
</template>
<script>
import iconService from "@/api/icon/iconService.js";
const defaultAccept = [".svg", ".png"];

export default {
  model: {
    prop: ["value"],
    event: ["change"],
  },
  props: {
    value: {},
    imgSize: {
      type: Number,
      default: 56,
    },
    acceptList: {
      type: Array,
      default: () => [...defaultAccept],
    },
    wh: {
      type: Number,
      default: 69,
    },
    category: {
      type: [String, Array],
      default: "",
    },
    uploadCategory: {
      type: String,
    },
    autoCommit: {
      type: Boolean,
      default: false,
    },
    disabled: {
      type: Boolean,
      default: false,
    },
    insetType: {
      type: String,
      default: "",
    },
    temp: {
      type: String,
      default: "",
    },
    system: {
      type: Boolean,
      default: false,
    },
    popoverWidth: {
      type: Number,
      default: 400,
    },
    svg2Base64: {
      type: Boolean,
      default: false,
    },
    showDel: {
      type: Boolean,
      default: true,
    }
  },
  computed: {
    imgCoverBoxCls() {
      const { disabled, icon } = this;
      const hasIcon = Boolean(icon);

      return {
        "img-cover-disabled": disabled,
        "img-cover-box--has-icon": hasIcon,
      };
    },
    accept() {
      return this.acceptList.join(", ");
    },
    ifSvgIcon() {
      return this.category === "menu.system";
    },
    uploadCategoryFix() {
      if (this.uploadCategory) {
        return this.uploadCategory;
      } else {
        return this.category ? this.category : "";
      }
    },
  },
  data() {
    return {
      icon: "<init>",
      select: "",
      codeList: [],
      show: false,
      cache: {},
    };
  },
  watch: {
    value: {
      handler(val) {
        this.icon = val;
      },
    },
    icon(val, oldVal) {
      // 初始化不用触发此逻辑，优化拓扑图逻辑渲染
      if (oldVal !== "<init>") {
        this.$emit("change", val);
      }
    },
    show(val) {},
    category: {
      handler(val) {
        if (val != null && val != "") {
          this.queryCodeList();
        }
      },
      immediate: true,
    },
  },
  created() {
    this.icon = this.value;
  },
  mounted() {},
  methods: {
    openUpload() {
      this.$refs.fileInput.click();
      // 点击上传后，隐藏popover
      this.show = false;
      this.$emit("select");
    },
    uploaded(e) {
      const file = e.target.files[0];
      if (file) {
        const { acceptList } = this;
        const ifAcceptFileType = acceptList.some((suffix) =>
          this.__ends(file.name, suffix)
        );

        if (!ifAcceptFileType) {
          this.$message({
            message: "文件格式不正确，请重新上传！",
            type: "warning",
          });
          return;
        }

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
        iconService
          .upload(formData, this.uploadCategoryFix, this.autoCommit)
          .then((res) => {
            if (res.status == 200) {
              this.deleteCache(this.icon);
              this.icon = res.data;
              this.cache[this.icon] = "1";
              this.hidePopover();

              if (this.autoCommit) {
                this.queryCodeList();
              }
            } else {
              this.$error("上传失败", res);
            }
          })
          .finally(() => {
            this.$refs.fileInput.value = "";
          });
      }
    },
    onSelect(code, e) {
      this.select = code;
      this.confirmSelect();
      this.$emit("select");
    },
    confirmSelect() {
      if (this.select === null || this.select === "") {
        return;
      }
      this.icon = this.select;
      this.hidePopover();
    },
    hidePopover() {
      this.select = "";
      this.show = false;
    },
    deleteImg() {
      this.deleteCache(this.icon);
      this.hidePopover();
      this.icon = "";
      this.$refs.fileform.reset();
    },
    deletePic(code) {
      this.$hiteConfirm('确认删除该图标吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        // 调用服务端接口删除图标
        iconService.deleteIcon(code).then(res => {
          if (res.status === 200) {
            // 从codeList中删除指定的图标
            const index = this.codeList.indexOf(code);
            if (index > -1) {
              this.codeList.splice(index, 1);
            }

            // 如果删除的是当前选中的图标，则清除选中状态
            if (this.icon === code) {
              this.icon = "";
            }

            this.$message({
              message: '图标删除成功',
              type: 'success'
            });
          } else {
            this.$message({
              message: '图标删除失败: ' + (res.message || ''),
              type: 'error'
            });
          }
        }).catch(error => {
          this.$message({
            message: '图标删除失败',
            type: 'error'
          });
        });
      }).catch(() => {
        // 用户取消删除
      });
    },
    deleteCache(key) {
      if (key != null && key != "") {
        Reflect.deleteProperty(this.cache, key);
      }
    },
    confirm() {
      if (Object.keys(this.cache).length > 0) {
        iconService.batchConfirmUpload(Object.keys(this.cache));
      }
    },
    queryCodeList() {
      this.codeList.splice(0, this.codeList.length);
      iconService.queryIconList(this.category, this.system).then((res) => {
        this.codeList = res.data.rows.map((row) => row.code);
      });
    },
  },
};
</script>
<style lang="scss">
.img-cover-box {
  position: relative;
  cursor: pointer;
  .main-icon {
    height: 100%;
    width: 100%;
    border-radius: 8px;
  }
  &.img-cover-disabled {
    cursor: not-allowed;
    background: var(--input__inner-disabled-bg);
  }
}
.img-cover-box--has-icon {
  &:hover {
    .img-cover {
      display: flex;
    }
  }
}
.img-cover {
  position: absolute;
  top: -10px;
  right: -10px;
  width: 20px;
  height: 20px;
  display: none;
  align-items: center;
  justify-content: center;
  background: #495778;
  border-radius: 50%;
  cursor: pointer;
  text-align: center;

  .icon-item {
    width: 10px;
    height: 10px;
    vertical-align: 0.105em;
  }
}

.img-noImg {
  width: 69px;
  height: 69px;
  border: 1px solid #55617d;
  border-radius: 8px 8px 8px 8px;
  display: flex;
  justify-content: center;
  align-items: center;
  cursor: pointer;
}

.imgSetting-container {
  padding: 8px !important;
  background: var(--input-bg-color) !important;
  border: 1px solid var(--basic-border-color) !important;

  &[x-placement^="top"] {
    margin-bottom: 8px;

    .popper__arrow {
      border-top-color: var(--basic-border-color);
    }

    .popper__arrow::after {
      border-top-color: var(--input-bg-color);
    }
  }

  &[x-placement^="bottom"] {
    margin-top: 8px;

    .popper__arrow {
      border-bottom-color: var(
        --basic-border-color
      ) !important;
    }

    .popper__arrow::after {
      border-bottom-color: var(--input-bg-color) !important;
    }
  }

  .title {
    display: flex;
    justify-content: space-between;
    align-items: center;

    a {
      height: 22px;
      font-size: 14px;
      font-weight: 400;
      color: #39adff;
      line-height: 22px;
      cursor: pointer;
    }

    .syscomfirm {
      color: rgba(57, 173, 255, 0.6);
      cursor: not-allowed;

      &.active {
        color: #39adff;
        cursor: pointer;
      }
    }
  }

  .main {
    padding-top: 8px;

    .main-pic {
      display: flex;
      justify-content: flex-start;
      flex-wrap: wrap;
      margin: -4px;

      .pic-frame {
        margin: 4px;
        cursor: pointer;
        position: relative;

        &.active {
          border: 1px solid #39adff;
        }

        > img {
          width: 100%;
          height: 100%;
        }

        &.pic-frame-svg-icon {
          > img {
            color: var(--basic-font-color);
            filter: drop-shadow(
              var(--basic-font-color) 100000px 0px
            );
            transform: translateX(-100000px);
          }
        }

        .pic-frame-delete {
          position: absolute;
          top: -8px;
          right: -8px;
          width: 18px;
          height: 18px;
          display: none;
          align-items: center;
          justify-content: center;
          background: #495778;
          border-radius: 50%;
          cursor: pointer;
          text-align: center;

          .icon-item {
            width: 9px;
            height: 9px;
            vertical-align: 0.105em;
          }
        }

        &:hover {
          .pic-frame-delete {
            display: flex;
          }
        }
      }
    }
  }
}
</style>
