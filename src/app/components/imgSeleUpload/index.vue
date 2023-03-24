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
    <input type="file" ref="fileInput" style="display: none;" @change="fileChange">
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
       codeList: ['e02f8e5588714085980ba2db50625bd4', '9248719ea6a8421da1089f338b8b3fb6', '5d8a56547a854e8088c8252da9f0b5c6', '6a29bf69a1674c71a232ed0652a8c4ba','819fac7d20f648c5946599d394b3872a', 'bd672f70f69d40c799017aee6bc9c148', '246630fdd9ba4c688b1f4e2db1f4a560', '870d1a10cba64fa1b46deaeb354477d2'],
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
    }
   },
   watch: {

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