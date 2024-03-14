<template>
  <div>
    <hite-dialog
      :visible.sync="config.visible"
      :title="config.tool.label"
      width="1000px"
      top="20vh"
      @close="closeTool"
    >
      <div class="protocols-tools-content">
        <hite-form
          ref="form"
          :model="config.params"
          label-width="120px"
          :disabled="started"
          :rules="rules"
        >
          <hite-row :span="24" :gutter="20" style="margin-right: 25px">
            <hite-col :span="12">
              <hite-form-item label="IP地址" prop="ipAddress" key="ipAddress">
                <ip-picker v-model="config.params.ipAddress" />
              </hite-form-item>
            </hite-col>
            <hite-col :span="12">
              <hite-form-item
                label="访问协议"
                prop="fangwenxieyi"
                key="fangwenxieyi"
              >
                <hite-select
                  v-model="config.params.fangwenxieyi"
                  :options="fangwenxieyiOpts"
                ></hite-select>
              </hite-form-item>
            </hite-col>
            <hite-col :span="12">
              <hite-form-item label="用户名" prop="username" key="username">
                <hite-input
                  v-model="config.params.username"
                  placeholder="请输入"
                  :maxlength="50"
                ></hite-input>
              </hite-form-item>
            </hite-col>
            <hite-col :span="12">
              <hite-form-item label="采集器" prop="samplingId" key="samplingId">
                <sampling-select
                  v-model="config.params.samplingId"
                ></sampling-select>
              </hite-form-item>
            </hite-col>
            <hite-col :span="12">
              <hite-form-item label="密码" prop="password" key="password">
                <hite-input
                  v-model="config.params.password"
                  type="password"
                  :show-password="false"
                  placeholder="请输入"
                  :maxlength="255"
                ></hite-input>
              </hite-form-item>
            </hite-col>
          </hite-row>
          <hite-row :span="24" :gutter="20" style="margin-right: 25px">
            <hite-col :span="24">
              <hite-form-item label="执行结果" key="result">
                <div class="excute-result">
                  <video
                    id="videoElement"
                    ref="videoElement"
                    muted
                    controls
                    autoplay
                    width="100%"
                    height="100%"
                  ></video>
                </div>
              </hite-form-item>
            </hite-col>
          </hite-row>
        </hite-form>
      </div>
      <span slot="footer" class="dialog-footer">
        <hite-button type="default" @click="closeTool">取消</hite-button>
        <hite-button v-if="flvPlayer" type="primary" @click="closeFlv"
          >关闭监控</hite-button
        >
        <hite-button v-else type="primary" :loading="started" @click="openFlv"
          >打开监控</hite-button
        >
      </span>
    </hite-dialog>
  </div>
</template>

<script>
import flvjs from "flv.js";
import { cloneDeep } from "lodash";
import toolService from '@/api/operation/toolService.js';
import samplingSelect from "@/app/components/sampling-select/index.vue";
import ipPicker from "@/app/components/ip-picker/index.vue";
import { validateIp } from "@/components/hite/ip/rule";
import { getObject } from "@/utils/index";
import { getDefaultConfig } from "../utils/config";
import { fangwenxieyiOpts } from "../utils/constant";
import vXterm from "../xterm/index.vue";

export default {
  components: {
    samplingSelect,
    vXterm,
    ipPicker,
  },
  props: {
    config: {
      type: Object,
      default: () => getDefaultConfig(),
    },
  },
  data() {
    return {
      rules: {
        ipAddress: [
          {
            required: true,
            message: "请输入IP地址",
            trigger: "change",
            validator: validateIp,
          },
        ],
      },
      started: false,
      messages: [],
      fangwenxieyiOpts,
      flvPlayer: null,
      currentParams: null,
    };
  },
  destroyed() {
    this.closeFlv();
  },
  methods: {
    validate() {
      return new Promise((resolve, reject) => {
        let v = this.$refs.form;
        if (v != null && v.validate != null) {
          v.validate((valid, info) => {
            if (valid) {
              resolve(valid);
            } else {
              reject(info);
            }
          });
        } else {
          resolve(true);
        }
      });
    },
    closeTool() {
      this.config.visible = false;

      this.$nextTick(() => {
        this.config.tool = {};
        this.config.params = {};
        this.messages = [];
        this.started = false;
        this.flvPlayer = null;
        this.currentParams = null;

        this.$emit("close");
      });
    },
    openFlv() {
      this.validate().then(() => {
        const { samplingId: appId } = this.config.params;
        const params = { appId };
        const { username, password, ipAddress } = this.config.params;
        const data = { username, password, ipAddress };
        this.started = true;

        toolService
          .openCamera({ params, data })
          .then((res) => {
            if (res.status === 200) {
              const resData = getObject(res.data);
              const flv_url = resData.httpUrl;

              if (flv_url == null || flv_url === "") {
                this.$errorTip("未获取到视频地址")
                return false;
              }

              if (flvjs.isSupported()) {
                this.currentParams = cloneDeep(data);
                const videoElement = document.getElementById("videoElement");

                this.flvPlayer = flvjs.createPlayer({
                  type: "flv",
                  isLive: true,
                  // hasAudio: true,
                  url: `http://${flv_url}`,
                  // url: "http://192.168.7.25:8082/flv?port=1935&app=live&stream=694debed-9ddc-4d49-8e82-3ff93ab5be49",
                  // url: "http://1011.hlsplay.aodianyun.com/demo/game.flv",
                });

                this.flvPlayer.attachMediaElement(videoElement);
                this.flvPlayer.load();
                this.flvPlayer.play();
              }
            } else {
                const msg = res.message || "获取视频地址失败";
                this.$errorTip(msg)
            }
          })
          .finally(() => {
            this.started = false;
          });

        // const openCamera = () =>
        //   Promise.resolve({
        //     status: 200,
        //     data: { httpUrl: "https://www.baidu.com/" },
        //   });

        // openCamera(this.config.params).then((res) => {
        //   this.currentParams = cloneDeep(this.config.params);

        //   if (res.status === 200 && res.data) {
        //     let flv_url = res.data.httpUrl;

        //     if (flv_url == null) {
        //       this.msgError("未获取到视频地址！");
        //       return false;
        //     }

        //     if (flvjs.isSupported()) {
        //       const videoElement = document.getElementById("videoElement");

        //       this.flvPlayer = flvjs.createPlayer({
        //         type: "flv",
        //         isLive: true,
        //         // hasAudio: true,
        //         // url: window.location.origin + flv_url,
        //         url: "http://1011.hlsplay.aodianyun.com/demo/game.flv",
        //       });

        //       this.flvPlayer.attachMediaElement(videoElement);
        //       this.flvPlayer.load();
        //       this.flvPlayer.play();
        //     }
        //   } else {
        //     this.msgError(res.msg);
        //   }
        // });
      });
    },
    closeFlv() {
      if (this.flvPlayer) {
        this.flvPlayer.destroy();
        this.flvPlayer = null;
      }
      // if (this.currentParams?.ipAddress) {
      //   const closeCamera = () => Promise.resolve({ status: 200 });

      //   closeCamera(this.currentParams.ipAddress).then((res) => {
      //     if (res.status === 200) {
      //       if (this.flvPlayer) {
      //         this.flvPlayer.destroy();
      //         this.flvPlayer = null;
      //       }
      //       const message = res.message || "关闭成功";
      //       this.$message.success(message);
      //     } else {
      //       this.$errorTip(res.message);
      //     }
      //   });
      // }
    },
  },
};
</script>

<style lang="scss" scoped>
.protocols-tools-content {
  padding: 16px 0 11px;
}

::v-deep {
  .el-input-number .el-input__inner {
    text-align: left;
  }
}

.excute-result {
  color: #52bc47;

  .el-icon-success {
    margin-right: 3px;
  }
}

.dialog-wrapper {
  padding: 15px;
}
</style>

<style lang="scss">
.xterm-dialog {
  .el-dialog__body {
    border-radius: 0 0 8px 8px;
  }
}
</style>
