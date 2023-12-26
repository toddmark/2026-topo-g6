<template>
  <div class="icon-wrapper">
    <div class="title">
      <a @click="uploadImg">上传</a>
    </div>
    <form ref="fileform">
      <input type="file" ref="fileInput" style="display: none;" @change="fileChange" />
    </form>
  </div>
</template>

<script>
  import iconService from "@/api/icon/iconService.js";
  export default {
    name: 'HiteIcon',
    model: {
      prop: 'code',
      event: 'finish'
    },
    props: {
      category: {
        type: String,
        default: ''
      },
    },
    data() {
      return {
        cusCode: this.code,
      }
    },
    created() {

    },
    watch: {

    },
    methods: {
      uploadImg() {
        this.$refs.fileInput.click()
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
              // this.$message.error(res.message);
              this.$errorTip(res.message)
            }
          })
        }
      },
    }
  };
</script>
<style lang="scss" scoped>
  .icon-wrapper {
    .title {
      // display: flex;
      // justify-content: space-between;
      // align-items: center;
      a {
        height: 22px;
        font-size: 14px;
        font-weight: 400;
        color: #39ADFF;
        line-height: 22px;
        cursor: pointer;
      }

    }
  }
</style>