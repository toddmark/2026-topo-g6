<template>
  <el-popover
    popper-class="imgSeleUpload-container"
    placement="bottom-start"
    width="400"
    v-model="show"
    trigger="click"
    :disabled="disabled"
    @hide="hidePopover"
    >
    <div class="title">
      <a @click="uploadImg">上传</a>
      <a @click="comfirmUpload" :class="[{active: sysCode != ''}, 'syscomfirm']">确认</a>
    </div>
    <form ref="fileform">
      <input type="file" ref="fileInput" style="display: none;" @change="fileChange" />
    </form>
    <div class="main">
      <div class="main-pic">
        <div v-for="item in codeList" :key="item"  class="pic-frame" :style="'width:'+imgSize+'px;height:'+imgSize+'px; padding:'+ Math.ceil(imgSize/7)+'px;'" :class="{active: sysCode == item}" @click="e => picClick(item, e)">
          <img :src="'ops/api/v1/icon/download/' + item" :key="item" />
        </div>
      </div>
    </div>
    <template v-slot:reference>
      <slot></slot>
    </template>
  </el-popover>
</template>
<script>
 import iconService from "@/api/icon/iconService.js";

 export default {
   data() {
     return {
       codeList: [],
       cusCode: '',
       sysCode: '',
       show: false
     }
   },
   props: {
    imgSize: {
      type: Number,
      default: 56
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
   watch: {

   },
   created() {
    if(this.insetType != null && this.insetType != '') {
      const categoryParam = this.insetType === 'avatar'? 'avatar.default': this.insetType === 'menu'? 'menu.system': ''
      const config = {filters: []}
      config.category = categoryParam
      config.pageNum = 1,
      config.pageSize = 10000,
      iconService.queryIconList(config).then(res => {
        this.codeList = res.data.rows.map(row => row.code)
      })
    }
   },
   mounted() {
   },
   methods: {
    picClick(code, e) {
      this.sysCode = code
      document.querySelectorAll('.pic-frame').forEach(item => {
        item.classList.remove('active')
      })
    },
    uploadImg() {
      this.$refs.fileInput.click()
    },
    comfirmUpload() {
      if(this.sysCode === null || this.sysCode === '') {
        return
      }
      this.$emit('finish', this.sysCode)
      this.show = false
    },
    fileChange(e) {
      const file = e.target.files[0]
      if(file) {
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
    },
    resetUpload() {
      this.$refs.fileform.reset()
    }
   }
 }
</script>
<style lang="scss">
  .imgSeleUpload-container {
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
        color: rgba(57,173,255,0.6);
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
          > img {
            width: 100%;
            height: 100%;
          }

        }
      }
    }
  }
</style>