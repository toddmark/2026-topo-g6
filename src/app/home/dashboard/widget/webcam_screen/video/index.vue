<template>
  <div class="webcam_video-container">
    <div class="video-wrapper" v-loading="showLoading" element-loading-spinner="el-icon-loading" element-loading-background="#191919">
      <video
        id="videoElement"
        ref="videoElement"
        muted
        :controls="false"
        autoplay
        width="100%"
        height="100%"
      ></video>
    </div>
    <sampling-select
      v-model="samplingId"
      v-show="false"
    ></sampling-select>
    <err-notice ref="errNotice"></err-notice>
    <div class="open-video" v-show="playShow">
      <svg-icon icon-class="wd-webcam_screen-play" style="width: 24px; height: 24px; cursor: pointer;" @click="openVideo"/>
    </div>
  </div>
</template>
<script>
   import errNotice from "@/app/home/components/err-notice/index.vue"
   import credentialService from '@/api/monitor/credentialService.js';
   import resourceService from "@/api/cmdb/resourceService";
   import toolService from "@/api/operation/toolService.js";
   import samplingSelect from "@/app/components/sampling-select/index.vue";
   import flvjs from "flv.js";

   export default {
    name: 'scatterChart',
    components: {
      errNotice,
      samplingSelect,
    },
    props: {
      settingData: {
        type: Object
      }
    },
    data() {
      return {
        isBeeper: false,
        samplingId: null,
        ipAddress: '',
        username: '',
        password: '',
        flvPlayer: null,
        showLoading: false,
        playShow: true
      }
    },
    methods: {
      openVideo() {
        this.showLoading = true
        this.playShow = false
        this.repaintChart()
      },
      repaintChart() {
        const p1 = new Promise((resolve, reject) => {
          resourceService.getResourceById(this.settingData.resourceId).then(res => {
            if (res.status == 200) {
              this.ipAddress = res.data.ip
              if(!this.ipAddress) {
                reject("设备IP为空")
              } else {
                resolve()
              }
            } else {
              this.ipAddress = ''
              reject(res.message)
            }
          })
        })
        const p2 = new Promise((resolve, reject) => {
          credentialService.getResourceCredential(this.settingData.resourceId).then(res => {
            if (res.status == 200) {
              if (res.data != null) {
                if(res.data.onvif) {
                  credentialService.get(res.data.onvif.credential).then(ret => {
                    if (ret.status === 200) {
                      this.username = ret.data.parameters.username
                      this.password = ret.data.parameters.password
                      resolve()
                    } else {
                      reject(ret.message)
                    }
                  })
                } else {
                  this.username = ''
                  this.password = ''
                  reject("未获取到访问凭据")
                }
              } else {
                this.username = ''
                this.password = ''
                reject("未获取到访问凭据")
              }
            } else {
              this.username = ''
              this.password = ''
              reject(res.message)
            }
          })
        })
        Promise.all([p1, p2]).then(() => {
          const params = { appId: this.samplingId }
          const data = { username: this.username, password: this.password, ipAddress: this.ipAddress }
          toolService.openCamera({ params, data }).then((res) => {
            if (res.status === 200) {
              const resData = res.data;
              this.showLoading = false
              if (resData == null || resData === "") {
                this.$refs.errNotice.open("未获取到视频地址")
                return false;
              }
              const flv_url = resData.httpUrl;
              if (flv_url == null || flv_url === "") {
                this.$refs.errNotice.open("未获取到视频地址")
                return false;
              }
              if (flvjs.isSupported()) {
                const videoElement = document.getElementById("videoElement");

                this.flvPlayer = flvjs.createPlayer({
                  type: "flv",
                  isLive: true,
                  url: `http://${flv_url}`,
                });

                this.flvPlayer.attachMediaElement(videoElement);
                this.flvPlayer.load();
                this.flvPlayer.play();
              }
            } else {
              const msg = res.message || "获取视频地址失败";
              this.showLoading = false
              this.$refs.errNotice.open(msg)
            }
          })
        }, msg => {
          this.showLoading = false
          this.$refs.errNotice.open(msg)
        })
      },
      closeFlv() {
        if (this.flvPlayer) {
          this.flvPlayer.destroy();
          this.flvPlayer = null;
        }
      }
    },
    beforeDestroy() {
      this.closeFlv();
    },
  }
</script>

<style lang="scss" scoped>
  .webcam_video-container {
    width: 100%;
    min-width: 400px;
    height: 100%;
    margin: 0 auto;
    background: var(--dashboard-chart-bg);
    position: relative;
    .video-wrapper {
      height: 100%;
      ::v-deep .el-loading-spinner {
        margin-top: 0;
        transform: translateY(-50%);
        height: 30px;
        display: flex;
        justify-content: center;
        align-items: center;
        i {
          color: #fff;
          font-size: 24px;
        }
      }
    }
    .open-video {
      position: absolute;
      left: 0;
      top: 0;
      width: 100%;
      height: 100%;
      background: #191919;
      display: flex;
      justify-content: center;
      align-items: center;
    }
  }
</style>
