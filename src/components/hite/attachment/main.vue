<template>
  <div class="attachment-wrapper">
    <div class="title">
      <a @click="uploadImg">上传</a>
    </div>
    <transition-group
      tag="ul"
      class="upload-ul"
      name="el-list"
    >
      <li
        v-for="file in fileList"
        :class="['upload-list__item']"
        :key="''+file.uid"
      >
        <a class="upload-list__item-name" @click="handleClick(file)">
          <i class="status-icon el-icon-document"></i>{{file.name}}
        </a>
        <label class="upload-success-item">
          <i :class="{
            'el-icon-upload-success': true,
            'el-icon-circle-check': true,
          }"></i>
        </label>
      </li>
    </transition-group>
    <form ref="fileform">
      <input type="file" ref="fileInput" style="display: none;" @change="fileChange" />
    </form>
  </div>
</template>

<script>
  import iconService from "@/api/icon/iconService.js";
  export default {
    name: 'HiteAttachment',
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
        fileList: []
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
              this.fileList.push(file)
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
  .attachment-wrapper {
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
    .upload-ul {
      margin: 0;
      padding: 0;
      list-style: none;
      .upload-list__item {
        transition: all .5s cubic-bezier(.55,0,.1,1);
        font-size: 14px;
        color: #606266;
        line-height: 1.8;
        margin-top: 5px;
        position: relative;
        box-sizing: border-box;
        border-radius: 4px;
        width: 100%;
        &:first-child {
          margin-top: 10px;
        }
        &:hover {
          background-color: #f5f7fa;
        }
        .upload-list__item-name {
          color: #606266;
          display: block;
          margin-right: 40px;
          overflow: hidden;
          padding-left: 4px;
          text-overflow: ellipsis;
          transition: color .3s;
          white-space: nowrap;
          .status-icon {
            height: 100%;
            margin-right: 7px;
            color: #909399;
            line-height: inherit;
          }
        }
        .upload-success-item {
          position: absolute;
          right: 5px;
          top: 0;
          line-height: inherit;
        }
      }
    }
  }
</style>