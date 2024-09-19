<template>
  <div>
    <hite-dialog
      class="common-dialog"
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
                <ip-picker
                  v-model="config.params.ipAddress"
                  need-fetch-credential
                  :autoFetchCredential="config.props.autoFetchCredential"
                  :defaultResourceId="config.props.defaultResourceId"
                  :protocols="['onvif']"
                  :readonlys="[started, started, started, started]"
                  :meta="config.props.metaClass || 'webcam'"
                  @resource-change="ipPickerResourceChange"
                />
              </hite-form-item>
            </hite-col>

            <hite-col :span="12">
              <hite-form-item label="端口" prop="port" key="port">
                <hite-input-number
                  v-model="config.params.port"
                  :max="9999"
                  :controls="false"
                  placeholder="请输入"
                  style="width: 100%"
                />
              </hite-form-item>
            </hite-col>

            <hite-col :span="12" v-if="config.props.showCredential">
              <hite-form-item label="访问凭据" prop="credential">
                <credential-select
                  class="credential-select"
                  v-model="config.params.credential"
                  protocol="onvif"
                  @select="handleCredentialSelect"
                ></credential-select>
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
                <hite-input-password
                  v-model="config.params.password"
                  type="password"
                  placeholder="请输入"
                  :maxlength="255"
                ></hite-input-password>
              </hite-form-item>
            </hite-col>
          </hite-row>
          <template v-if="config.props.showExcuteResult">
            <hite-row
              v-if="result"
              :span="24"
              :gutter="20"
              style="margin-right: 25px"
            >
              <hite-col :span="24">
                <hite-form-item label="执行结果" key="excuteResult">
                  <div class="excute-result">
                    <i class="el-icon-success"></i>访问正常
                  </div>
                </hite-form-item>
              </hite-col>
            </hite-row>
          </template>
          <hite-row
            v-if="config.props.showVideo"
            :span="24"
            :gutter="20"
            style="margin-right: 25px"
          >
            <hite-col :span="24">
              <hite-form-item label="执行结果" key="videoResult">
                <div class="video-result">
                  <video
                    id="videoElement"
                    ref="videoElement"
                    muted
                    controls
                    autoplay
                    preload="none"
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
        <!-- <hite-button v-if="flvPlayer" type="primary" @click="closeFlv"
          >停止</hite-button
        > -->
        <hite-button type="primary" :loading="started" @click="executeTool"
          >执行</hite-button
        >
      </span>
    </hite-dialog>
  </div>
</template>

<script>
import flvjs from "flv.js";
import { cloneDeep } from "lodash";
import credentialSelect from "@/app/components/credential/select/index.vue";
import toolService from "@/api/operation/toolService.js";
import samplingSelect from "@/app/components/sampling-select/index.vue";
import ipPicker from "@/app/components/ip-picker/index.vue";
import { validateIp } from "@/components/hite/ip/rule";
import { getObject } from "@/utils/index";
import { getDefaultConfig } from "../utils/config";
import vXterm from "../xterm/index.vue";

export default {
  components: {
    credentialSelect,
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
        username: [
          {
            required: true,
            message: "不能为空",
            trigger: "change",
          },
        ],
        password: [
          {
            required: true,
            message: "不能为空",
            trigger: "change",
          },
        ],
      },
      result: false,
      started: false,
      messages: [],
      flvPlayer: null,
      currentReqData: null,
      currentResData: null,
      keepAliveTimer: null,
      id: null,
    };
  },
  created() {
    this.id = Date.now();
  },
  beforeDestroy() {
    this.id = null;
    this.closeTool();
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
    async closeTool() {
      this.config.visible = false;
      await this.closeFlv();

      this.$nextTick(() => {
        this.config.tool = {};
        this.config.params = {};
        this.messages = [];
        this.started = false;
        this.flvPlayer = null;
        this.currentReqData = null;

        this.$emit("close");
      });
    },
    executeTool() {
      this.closeFlv();
      this.validate().then(() => {
        const { samplingId: appId } = this.config.params;
        const { type } = this.config.tool;
        const params = { appId, type };
        const data = cloneDeep(this.config.params);

        if (data.protocol === "-1") {
          delete data.protocol;
        }

        this.started = true;

        this.openFlv().finally(() => {
          this.started = false;
        });
      })
      .catch(() => {});
    },
    openFlv() {
      const { samplingId: appId } = this.config.params;
      const params = { appId };
      const data = { ...this.config.params };
      const reqData = { params, data };
      const { id } = this;

      return toolService.openCamera(reqData).then((res) => {
        if (this.id !== id) return;

        if (res.status === 200) {
          const resData = getObject(res.data);
          const flv_url = resData.httpUrl;
          const hasFlvUrl = Boolean(flv_url);

          if (!hasFlvUrl) {
            this.$errorTip("未获取到视频地址");
            return false;
          }

          if (this.config.props.showVideo) {
            if (flvjs.isSupported()) {
              this.currentReqData = cloneDeep(reqData);
              this.currentResData = cloneDeep(resData);
              const videoElement = document.getElementById("videoElement");

              this.flvPlayer = flvjs.createPlayer({
                type: "flv",
                // hasAudio: true,
                url: `http://${flv_url}`,
                // url: "http://192.168.7.25:8082/flv?port=1935&app=live&stream=694debed-9ddc-4d49-8e82-3ff93ab5be49",
                // url: "http://1011.hlsplay.aodianyun.com/demo/game.flv",
              }, {
                isLive: true,                       // 确认是直播流
                autoCleanupSourceBuffer: false, // 禁用自动缓存清理
                autoCleanupMaxBackwardDuration: 0, // 禁用历史缓存
                lazyLoad: false, // 禁用懒加载
                lazyLoadMaxDuration: 0, // 禁用缓存
              });

              this.flvPlayer.attachMediaElement(videoElement);
              this.flvPlayer.load();
              this.flvPlayer.play();

              this.keepAlive();
            }
          }

          if (this.config.props.showExcuteResult) {
            this.result = true;
          }
        } else {
          const msg = "获取视频地址失败";
          this.$errorTip(msg);
        }
      });
    },
    closeFlv() {
      return new Promise((resolve) => {
        if (this.currentReqData?.data?.ipAddress) {
          const reqData = {
            deviceIp: this.currentReqData?.data?.ipAddress,
            appId: this.currentReqData?.params?.appId,
          };
          toolService
            .closeCamera({ params: reqData })
            .then((res) => {
              if (res.status === 200) {
                if (this.flvPlayer) {
                  this.flvPlayer.destroy();
                  this.flvPlayer = null;
                }
                // const message = res.message || "关闭成功";
                // this.$message.success(message);
                this.clearKeepAlive();
              } else {
                this.$errorTip(res.message);
              }
            })
            .finally(resolve);
        } else {
          resolve();
        }
      });
    },
    keepAlive({ immediate = false, timeout = 60000 } = {}) {
      const refresh = () => {
        const { token } = getObject(this.currentResData);
        const appId = this.currentReqData?.params?.appId;
        const params = {
          token,
          appId,
        };
        return toolService.keepAlive({ params }).then((res) => {
          if (res.status != 200) {
            throw new Error("status is not 200");
          }
        });
      };

      const intervalRefresh = () => {
        this.clearKeepAlive();

        return refresh().finally(() => {
          this.keepAlive({ timeout });
        });
      };

      if (immediate) {
        intervalRefresh();
      } else {
        this.keepAliveTimer = setTimeout(intervalRefresh, timeout);
      }
    },
    clearKeepAlive() {
      if (this.keepAliveTimer) {
        clearTimeout(this.keepAliveTimer);
        this.keepAliveTimer = null;
      }
    },
    handleCredentialSelect(credential) {
      if (credential) {
        const parameters = getObject(credential.parameters);
        const { username, password, port } = parameters;

        this.config.params.username = username;
        this.config.params.password = password;
        this.config.params.port = port;
        this.config.params.credential = credential.name;
      } else {
        this.config.params.username = "";
        this.config.params.password = "";
        this.config.params.port = void 0;
        this.config.params.credential = "";
        this.$nextTick(() => {
          this.$refs.form.clearValidate();
        });
      }
    },
    ipPickerResourceChange({ credentials }) {
      const { onvif: credential } = credentials;
      this.handleCredentialSelect(credential);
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
  .credential-select {
    padding-left: 0 !important;
    padding-right: 0 !important;
  }
}

.video-result {
  & > video {
    border-radius: 4px;

    // &::-webkit-media-controls-timeline {
    //   display: none;
    // }
  }
}

.excute-result {
  color: #52bc47;
  line-height: 32px;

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
