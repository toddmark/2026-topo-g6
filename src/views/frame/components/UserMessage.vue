<template>
  <div class="user-message-container">
    <el-badge class="userbar-badge" is-dot v-if="hasUnreadMessage">
      <el-tooltip content="用户消息" effect="dark" placement="bottom">
        <div class="msg-wrapper" @click="setShow">
          <i class="iconfont hite-msg">&#xe6c6;</i>
        </div></el-tooltip
      >
    </el-badge>
    <el-tooltip v-else content="用户消息" effect="dark" placement="bottom">
      <div class="msg-wrapper" @click="setShow">
        <i class="iconfont hite-msg">&#xe6c6;</i>
      </div>
    </el-tooltip>
    <el-card
      v-show="show"
      class="msg-card"
      :body-style="{ padding: '10px 0px 0px 0px' }"
      ref="msgCard"
      v-loading="ifLoadingMessage"
    >
      <div slot="header" class="msg-header">
        <div class="msg-header-item">
          <i class="icon-item iconfont" title="全部已读">&#xe636;</i>
          <hite-button
            class="operation-btn operation-btn-read-all"
            type="text"
            @click="readAll"
            >全部已读</hite-button
          >
        </div>
        <div class="msg-header-item">
          <i class="icon-item iconfont" title="全部消息">&#xe635;</i>
          <hite-button
            class="operation-btn operation-btn-message"
            type="text"
            @click="toAll"
            >全部消息</hite-button
          >
        </div>
      </div>
      <div class="msg-body">
        <template v-if="list && list.length > 0">
          <div class="notice-message" v-for="item in list" :key="item.id">
            <div class="msg-content">
              <div class="msg-content-row" @click="() => clickMsg(item)">
                <div class="msg-content-icon">
                  <i class="iconfont" v-html="getIconUnicode(item)"></i>
                </div>
                <div class="msg-content-text">
                  <div class="msg-content-text-row">
                    <hite-placeholder
                      :value="item.content.content"
                      use-default-slot
                    >
                      <hite-tooltip
                        effect="dark"
                        :content="item.content.content"
                        placement="top"
                        popper-class="tooltip-message-content-info"
                      >
                        <span class="content-info">{{
                          item.content.content
                        }}</span>
                      </hite-tooltip>
                    </hite-placeholder>
                  </div>
                  <div class="msg-content-text-row">
                    <hite-placeholder
                      :value="item.time"
                      use-default-slot
                    >
                      <span>{{ item.time }}</span>
                    </hite-placeholder>
                  </div>
                </div>
              </div>
              <i class="iconfont msg-close" @click="closeMsg(item)">&#xe63e;</i>
            </div>
          </div>
        </template>
        <div class="no-message" v-else>
          <div class="no-msg-wrapper">
            <div class="no-msg-icon">
              <svg-icon class="no-new-msg" icon-class="no-new-msg"></svg-icon>
            </div>
            <div class="no-msg-text">没有新消息</div>
          </div>
        </div>
      </div>
      <div class="more-message" v-if="list && list.length > 0">
        <p>
          <span @click="goHomeMessage" class="more-text">
            <a style="color: #18afff"> 更多 </a>
          </span>
        </p>
      </div>
    </el-card>
    <audio
      ref="codeAudio"
      :loop="false"
      src=""
      muted
      preload="auto"
    ></audio>
    <audio
      ref="alarmAudio"
      :loop="false"
      src="/static/media/alarm-baritone.mp3"
      muted
      preload="auto"
    ></audio>
    <audio
      ref="reportAudio"
      :loop="false"
      src="/static/media/ding.mp3"
      muted
      preload="auto"
    ></audio>
    <hite-beeper
      type="websocket"
      :topics="topic"
      @beep="loadTotal"
    ></hite-beeper>
  </div>
</template>

<script>
import { mapState, mapActions } from "vuex";
import userService from "@/api/userService";
import * as userMessage from "@/api/requestWrapper/user/messageWrapper";
import alarmService from "@/api/monitor/alarmService.js";
import reportItemsService from "@/api/report/reportItems/reportItemsService.js";
import configUpdateLogService from "@/api/operation/configUpdateLogService";
import { getObject, getArray, tryParse, getUtterance, supportSpeechSynthesis } from "@/utils/index";
import { hasClassInAncestors } from "@/utils/dom";
import { CHOOSING_AUDIO, SPEECH_AUDIO } from "@/app/monitor/moSetting/noticeMethod/utils/constant";

const ALARM_TYPE = "1";
const REPORT_TYPE = "2";
const CONFIG_TYPE = "3";
const msgTypeMap = {
  [ALARM_TYPE]: {
    label: "告警",
    unicode: "&#xe6d8;",
  },
  [REPORT_TYPE]: {
    label: "报表",
    unicode: "&#xe61e;",
  },
  [CONFIG_TYPE]: {
    label: "配置",
    unicode: "&#xe6d9;",
  },
};

export default {
  components: {},
  data() {
    return {
      show: false,
      list: [],
      topic: "notice_message_" + this.$store.getters.userInfo.id,
      theme: "dark",
      ifLoadingMessage: false,
    };
  },
  computed: {
    ...mapState({
      alarmAudioSwitch: (state) => state.app.alarmAudioSwitch,
    }),
    count() {
      return this.$store.state.user.messageCount;
    },
    hasUnreadMessage() {
      return this.$store.getters.hasUnreadMessage;
    },
  },
  created() {
    this.loadTotal();
  },
  mounted() {
    this.theme = window.localStorage.getItem("theme") || "light";
    window.addEventListener("themeChange", this.setItemEventHandler);
    window.addEventListener("click", this.windowClickHandler);
  },
  beforeDestroy() {
    window.removeEventListener("themeChange", this.setItemEventHandler);
    window.removeEventListener("click", this.windowClickHandler);
  },
  methods: {
    ...mapActions({
      openAlarmAudioSwitch: "app/openAlarmAudioSwitch",
      closeAlarmAudioSwitch: "app/closeAlarmAudioSwitch",
    }),
    setItemEventHandler(e) {
      if (e.key === "theme") {
        this.theme = e.newValue;
      }
    },
    windowClickHandler(e) {
      if (
        hasClassInAncestors({ element: e.target, className: "msg-wrapper" })
      ) {
        return;
      }

      if (!this.$refs.msgCard.$el.contains(e.target)) {
        this.show = false;
      }
    },
    async setShow() {
      if (this.show) {
        this.show = false;
      } else {
        this.show = true;
        this.ifLoadingMessage = true;
        try {
          this.loadTotal();
          await this.loadList();
        } catch (err) {
          console.error(err);
        }
        this.ifLoadingMessage = false;
      }
    },
    loadList() {
      let params = {
        pageNum: 1,
        pageSize: 100,
        status: "2",
        sort: { column: "id", order: "desc" },
      };
      return userService
        .pageMessage(params)
        .then((res) => {
          if (res.status == 200) {
            for (let row of res.data.rows) {
              let content = {};
              try {
                content = JSON.parse(row.content);
              } catch (ex) {
                console.log(ex);
              }
              row.content = content;
            }
            this.list = res.data.rows;
          } else {
            // this.$message.error("读取消息失败：" + res.message);
            this.$errorTip("读取消息失败：" + res.message);
            console.log(res);
          }
        })
        .catch((err) => {
          console.log(err);
        });
    },
    speakText({ text }) {
      let utterance = getUtterance({ text });
      let self = this;

      utterance.addEventListener("start", function startHandler () {
        self.openAlarmAudioSwitch();
        utterance.removeEventListener("start", startHandler)
      });

      utterance.addEventListener("end", function endHandler () {
        utterance.removeEventListener("end", endHandler);
        utterance = null;
        // 判断当前是否没有语音播放
        if (!window.speechSynthesis.speaking) {
          self.closeAlarmAudioSwitch();
        }
      });

      window.speechSynthesis.speak(utterance); // speechSynthesis自带队列
    },
    cancelSpeak() {
      // 停止播放语音
      window.speechSynthesis.cancel();
      this.closeAlarmAudioSwitch();
    },
    loadTotal(data) {
      if (data) {
        const obj = getObject(data);
        const msgList = getArray(obj[this.topic]);

        msgList.forEach((item) => {
          const voiceConfig = tryParse(item, {}, false);
          const {
            voiceEnable,
            noticeType,
            alarmAudio,
            audioType,
            alarmLabel,
            alarmStatus,
          } = voiceConfig;

          // 播放告警声音
          if (voiceEnable) {
            try {
              if (noticeType === "alarm") {
                if (
                  audioType === CHOOSING_AUDIO &&
                  alarmAudio != null &&
                  alarmAudio !== ""
                ) {
                  this.$refs.codeAudio.src =
                    "/static/media/alarm/" + alarmAudio;
                  this.cancelSpeak();
                  this.$nextTick(() => {
                    this.$refs.codeAudio.play();
                  });
                } else if (
                  audioType === SPEECH_AUDIO &&
                  supportSpeechSynthesis
                ) {
                  let text = alarmLabel;
                  if (alarmStatus === "RECOVER") {
                    text = `告警已恢复${text}`;
                  }
                  this.speakText({ text });
                } else {
                  this.cancelSpeak();
                  this.$refs.alarmAudio.play();
                }
              } else {
                this.cancelSpeak();
                this.$refs.reportAudio.play();
              }
            } catch (err) {
              console.log(err);
            }
          } else {
            this.cancelSpeak();
          }
        });
      }

      // 没有未读消息时，再去查询是否存在未读消息
      if (!this.hasUnreadMessage) {
        this.$store.dispatch("user/getMessageCount");
      }
    },
    clickMsg(item) {
      userMessage
        .readMessage(item.id)
        .then((res) => {
          if (res.status == 200) {
            this.show = false;
            this.loadTotal();

            if (item.type == REPORT_TYPE) {
              this.afterClickReportMsg(item);
            } else if (item.type == CONFIG_TYPE) {
              this.afterClickConfigMsg(item);
            } else {
              this.afterClickMsg(item);
            }
          } else {
            // this.$message.error("已读消息失败：" + res.message);
            this.$errorTip("已读消息失败：" + res.message);
            console.log(res);
          }
        })
        .catch((err) => {
          console.log(err);
        });
    },
    afterClickMsg(item) {
      alarmService.getAlarm(item.messageId).then((res) => {
        if (res.status == 200) {
          if (!res.data) {
            this.$errorTip("告警已删除");
            return;
          }
          this.$toPage({
            name: "alarmDetail",
            params: { id: item.messageId },
          });
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message);
        }
      });
    },
    afterClickReportMsg(item) {
      reportItemsService.queryReportItemsById(item.messageId).then((res) => {
        if (res.status == 200) {
          if (!res.data) {
            this.$errorTip("报表已删除");
            return;
          }
          if (item.content.executeOriginalStatus == "2") {
            this.$toPage({
              name: "reportItemsDetail",
              params: { id: item.messageId },
            });
          }
        } else {
          // this.$message.error(res.message);
          this.$errorTip(res.message);
        }
      });
    },
    afterClickConfigMsg(item) {
      configUpdateLogService
        .queryLogDetail({ id: item.messageId })
        .then((res) => {
          if (res.status == 200) {
            if (!res.data) {
              this.$errorTip("配置变更记录已删除");
              return;
            }

            const { recordId: targetId, compareRecordId: sourceId } = res.data;

            this.$toPage({
              name: "configChangeDetail",
              params: { targetId, sourceId },
            });
          } else {
            this.$errorTip(res.message);
          }
        });
    },
    readAll() {
      userMessage
        .readAllMessage()
        .then((res) => {
          if (res.status == 200) {
            this.count = 0;
          } else {
            // this.$message.error("全部已读失败：" + res.message);
            this.$errorTip("全部已读失败：" + res.message);
            console.log(res);
          }
        })
        .catch((err) => {
          console.log(err);
        });
    },
    toAll() {
      this.show = false;
      this.$toPage("message");
    },
    getIconUnicode(item) {
      const config = msgTypeMap[item.type];
      return config ? config.unicode : "";
    },
    getContentLabel(item) {
      const config = msgTypeMap[item.type];
      return config ? config.label : "";
    },
    goHomeMessage() {
      this.show = false;
      this.$toPage({
        name: "message",
        params: { status: 2 },
      });
    },
    closeMsg(item) {
      userMessage
        .readMessage(item.id)
        .then((res) => {
          if (res.status == 200) {
            this.loadTotal();
            this.loadList();
          } else {
            // this.$message.error("已读消息失败：" + res.message);
            this.$errorTip("已读消息失败：" + res.message);
            console.log(res);
          }
        })
        .catch((err) => {
          console.log(err);
        });
    },
  },
  watch: {
    count: {
      handler(val) {
        if (val === 0) {
          this.list = [];
        }
      },
    },
    alarmAudioSwitch: {
      handler(val) {
        // 关闭告警声音
        if (!val) {
          this.cancelSpeak();
        }
      },
    },
  },
};
</script>

<style lang="scss">
.user-message-container {
  margin-right: 26px;
  .userbar-badge {
    .el-badge__content.is-dot {
      width: 10px;
      height: 10px;
      border: none;
      top: 6px;
      right: 8px;
      background-color: #f84040;
    }
  }
  .msg-wrapper {
    width: 20px;
    height: 32px;
    line-height: 32px;
    text-align: center;
    cursor: pointer;
    .hite-msg {
      font-size: 20px;
      color: #ffffff;
    }
  }

  .msg-card {
    position: absolute;
    display: flex;
    flex-direction: column;
    width: 400px;
    max-height: 80vh;
    top: 55px;
    right: 2px;
    z-index: 6000;
    padding: 0 16px;
    background: var(--basic-bg-color);
    box-shadow: var(--msg-card-box-shadow);
    border: 1px solid var(--msg-card-border-color);

    .el-card__header {
      padding: 16px 0 8px 0;
      border-bottom: 1px solid var(--msg-card__header_border-bottom);
    }
    .el-card__body {
      flex: 1;
      padding: 0px !important;
      margin-top: 4px;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }
    .msg-header {
      display: flex;
      justify-content: flex-start;
      align-items: center;
      .msg-header-item {
        font-size: 14px;
        font-weight: 400;
        color: var(--msg-header-item-color);
        display: flex;
        align-items: center;
        .operation-btn {
          margin-left: 2px;
          padding: 0;
          height: 22px;
          line-height: 22px;
          &.operation-btn-read-all {
            margin-right: 8px;
          }
        }
        .icon-item {
          font-size: 16px;
          height: 16px;
        }
      }
    }
    .msg-body {
      height: 100%;
      overflow-y: auto;
      overflow-x: hidden;
      .notice-message {
        border-radius: 4px;
        padding-right: 4px;
        width: 360px;
        &:not(&:last-of-type) {
          margin-bottom: 8px;
        }
        .msg-content {
          padding: 8px 23px 8px 7px;
          border-radius: 4px;
          position: relative;
          background-color: var(--user-message-content-bg);
          .msg-content-row {
            display: flex;
            justify-content: flex-start;
            align-items: center;
            cursor: pointer;
            .msg-content-icon {
              margin-right: 7px;
              width: 30px;
              height: 30px;
              background: rgba(143, 172, 200, 0.2);
              border-radius: 50%;
              display: flex;
              align-items: center;
              justify-content: center;
              .iconfont {
                font-size: 16px;
                color: var(--basic-font-color);
              }
            }
            .msg-content-text {
              font-size: 14px;
              font-weight: 400;
              color: var(--basic-font-color);
              flex: 1;
              overflow: hidden;
              word-break: break-all;
              .msg-content-text-row {
                overflow: hidden;
                height: 22px;
                line-height: 22px;
                margin-top: 4px;
                &:first-child {
                  margin-top: 0;
                }
                .content-label {
                  font-weight: 600;
                  float: left;
                }
                .content-info {
                  word-wrap: break-word;
                  display: block;
                  overflow: hidden;
                  text-overflow: ellipsis;
                  white-space: nowrap;
                }
              }
            }
          }
          .msg-close {
            position: absolute;
            top: 8px;
            right: 8px;
            color: #39adff;
            font-size: 8.5px;
            height: 8.5px;
            cursor: pointer;
          }
        }
      }

      .no-message {
        height: 462px;
        .no-msg-wrapper {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
        }
        .no-new-msg {
          width: 64px;
          height: 64px;
        }
        .no-msg-text {
          height: 26px;
          line-height: 26px;
          font-size: 14px;
          font-weight: 400;
          color: var(--basic-font-color);
        }
      }
    }
    .more-message {
      padding: 5px 0;
      p {
        text-align: center;
        .more-text {
          display: inline-block;
          padding: 5px;
          font-size: 14px;
          font-weight: 400;
          text-align: center;
          cursor: pointer;
          .more-icon {
            color: #18afff;
            margin-bottom: 4px;
            transform: rotate(90deg);
          }
        }
      }
    }
  }
}

.tooltip-message-content-info {
  z-index: 7010 !important;
}
</style>
