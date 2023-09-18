<template>
    <el-popover popper-class="imgSetting-container" placement="bottom-start" width="400" v-model="show" trigger="click" :disabled="disabled" @hide="hidePopover">
      <div class="title">
        <a @click="uploadImg">上传</a>
        <a @click="comfirmUpload" :class="[{ active: sysCode != '' }, 'syscomfirm']" v-if="codeList && codeList.length > 0">确认</a>
      </div>
      <form ref="fileform">
        <input type="file" ref="fileInput" style="display: none;" @change="fileChange" />
      </form>
      <div class="main">
        <div class="main-pic">
          <div v-for="item in codeList" :key="item" class="pic-frame"
            :style="'width:' + imgSize + 'px;height:' + imgSize + 'px; padding:' + Math.ceil(imgSize / 7) + 'px;'"
            :class="{ active: sysCode == item }" @click="e => picClick(item, e)">
            <img :src="'ops/api/v1/icon/download/' + item" :key="item" />
          </div>
        </div>
      </div>
      <template slot="reference">
        <div :class="[{ normal: ! disabled }]" :style="{width: wh + 'px', height: wh + 'px'}">
          <template v-if="icon != ''">
            <img :src="'ops/api/v1/icon/download/' + icon" style="height: 100%; width: 100%; border-radius: 8px;" />
          </template>
          <template v-else>
            <div class="img-noImg"><slot name="blank"></slot></div>
          </template>
          <div class="img-cover" @click.stop="deleteImg" v-if="!disabled"><svg-icon class="icon-item white-close" icon-class="white-close" title="关闭" />
          </div>
        </div>
      </template>
    </el-popover>
</template>
<script>
import iconService from "@/api/icon/iconService.js";

export default {
  model: {
    prop: ["value"],
    event: ["change"],
  },
  props: {
    value: {
    },
    imgSize: {
      type: Number,
      default: 56
    },
    wh:{
      type: Number,
      default: 80
    },
    category: {
      type: String,
      default: ''
    },
    disabled: {
      type: Boolean,
      default: false
    },
    insetType: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      icon:"",
      select:"",
      codeList: [],
      cusCode: '',
      sysCode: '',
      show: false
    }
  },
  watch: {
    value:{
      handler(val){
        this.icon = val;
      }
    },
    icon(val){
      this.$emit("change", val);
    },
    show(val){
    }
  },
  created() {
    this.icon = this.value;
    const config = { filters: [] }
    config.category = this.category;
    config.pageNum = 1
    config.pageSize = 1000
    iconService.queryIconList(config).then(res => {
      this.codeList = res.data.rows.map(row => row.code)
    })
  },
  mounted() {
  },
  methods: {
    picClick(code, e) {
      this.sysCode = code
    },
    uploadImg() {
      this.$refs.fileInput.click()
    },
    comfirmUpload() {
      if (this.sysCode === null || this.sysCode === '') {
        return
      }
      this.$emit('change', this.sysCode)
      this.code = "";
      this.show = false
    },
    fileChange(e) {
      const file = e.target.files[0]
      if (file) {
        const formData = new FormData()
        formData.append('file', file)
        iconService.upload(formData, this.category).then(res => {
          if (res.status == 200) {
            this.cusCode = res.data
            this.$emit('finish', this.cusCode)
          } else {
            this.$message.error(res.message);
          }
        })
      }
    },
    hidePopover() {
      this.cusCode = ''
      this.sysCode = ''
      this.select = "";
    },
    resetUpload() {
      this.$refs.fileform.reset()
    },
    deleteImg(){
      this.icon = "";
    }
  }
}
</script>
<style lang="scss">

.img-cover {
        position: absolute;
        top: -10px;
        right: -10px;
        width: 20px;
        height: 20px;
        display: none;
        background: #495778;
        border-radius: 50%;
        cursor: pointer;
        text-align: center;

        .icon-item {
          width: 14px;
          height: 14px;
          vertical-align: 0.105em;
        }
      }
      
    .img-noImg {
      width: 80px;
      height: 80px;
      border: 1px dashed #55617D;
      border-radius: 8px 8px 8px 8px;
      display: flex;
      justify-content: center;
      align-items: center;
      cursor: pointer;
    }
.imgSetting-container {
  padding: 8px;
  background: #21242C;
  border: 1px solid #495778;

  &[x-placement^=top] {
    margin-bottom: 8px;

    .popper__arrow {
      border-top-color: #495778;
    }

    .popper__arrow::after {
      border-top-color: #21242C;
    }
  }

  &[x-placement^=bottom] {
    margin-top: 8px;

    .popper__arrow {
      border-bottom-color: #495778;
    }

    .popper__arrow::after {
      border-bottom-color: #21242C;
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
      color: #39ADFF;
      line-height: 22px;
      cursor: pointer;
    }

    .syscomfirm {
      color: rgba(57, 173, 255, 0.6);
      cursor: not-allowed;

      &.active {
        color: #39ADFF;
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

        &.active {
          border: 1px solid #39ADFF;
        }

        >img {
          width: 100%;
          height: 100%;
        }

      }
    }
  }
}</style>