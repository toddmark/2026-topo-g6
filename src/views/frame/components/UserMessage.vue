<template>
  <div class="user-message-container">
    <el-badge class="userbar-badge" :value="count" :max="99" v-if="count && count > 0">
      <div class="msg-wrapper" @click="setShow">
        <svg-icon class="hite-msg" icon-class="hite-msg"></svg-icon>
      </div>
    </el-badge>
    <div class="msg-wrapper" @click="setShow" v-else>
      <svg-icon class="hite-msg" icon-class="hite-msg"></svg-icon>
    </div>
    <el-card v-show="show" class="msg-card" :body-style="{ padding: '10px 0px 0px 0px' }" ref="msgCard" v-loading="ifLoadingMessage">
      <div slot="header" class="msg-header">
        <div class="msg-header-item">
          <i class="icon-item iconfont" title="全部已读">&#xe636;</i>
          <hite-button style="margin-left: 3px; margin-right: 16px;" type="text" @click="readAll">全部已读</hite-button>
        </div>
        <div class="msg-header-item">
          <i class="icon-item iconfont" title="全部消息">&#xe635;</i>
          <hite-button style="margin-left: 3px;" type="text" @click="toAll">全部消息</hite-button>
        </div>
      </div>
      <div class="msg-body">
        <template v-if="list && list.length > 0">
          <div class="notice-message" v-for="(item, index) in list" :key="index">
            <div class="msg-content" :class="getLevelStatusColor(item.level)" v-if="item.type == '1' && item.content.alarmStatus == 'ALARM'">
              <div class="msg-content-row"  @click="() => clickAlarm(item)">
                <div class="msg-content-icon"><svg-icon class="message-icon" icon-class="message-alarm"></svg-icon></div>
                <div class="msg-content-text">
                  <div class="msg-content-text-row"><span class="content-label">告警时间：</span><span>{{ item.time }}</span></div>
                  <div class="msg-content-text-row"><span class="content-label">告警消息：</span><span class="content-info">{{ item.content.content }}</span></div>
                </div>
              </div>
              <i class="iconfont msg-close" @click="closeMsg(item)">&#xe63e;</i>
            </div>
            <div class="msg-content" :style="theme === 'light'? 'background: rgba(82, 188, 71, 0.15)': 'background: rgba(82, 188, 71, 0.2)'" v-else-if="item.type == '1' && item.content.alarmStatus == 'RECOVER'">
              <div class="msg-content-row" @click="() => clickAlarm(item)">
                <div class="msg-content-icon"><svg-icon class="message-icon" icon-class="message-recover"></svg-icon></div>
                <div class="msg-content-text">
                  <div class="msg-content-text-row"><span class="content-label">恢复时间：</span><span>{{ item.time }}</span></div>
                  <div class="msg-content-text-row"><span class="content-label">告警消息：</span><span class="content-info">{{ item.content.content }}</span></div>
                </div>
              </div>
              <i class="iconfont msg-close" @click="closeMsg(item)">&#xe63e;</i>
            </div>
            <div class="msg-content" :style="theme === 'light'? 'background: rgba(82, 188, 71, 0.15)': 'background: rgba(82, 188, 71, 0.2)'" v-else-if="item.type == '2'">
              <div class="msg-content-row" @click="() => clickReport(item)">
                <div class="msg-content-icon"><svg-icon class="message-icon" icon-class="message-report"></svg-icon></div>
                <div class="msg-content-text">
                  <div class="msg-content-text-row"><span class="content-label">执行时间：</span><span>{{ item.time }}</span></div>
                  <div class="msg-content-text-row"><span class="content-label">执行消息：</span><span class="content-info">{{ item.content.content }}</span></div>
                </div>
              </div>
              <i class="iconfont msg-close" @click="closeMsg(item)">&#xe63e;</i>
            </div>
            <div class="msg-content" v-else :style="theme === 'light'? 'background: rgba(45, 158, 237, 0.15)': 'background: rgba(45, 158, 237, 0.2)'">
              <div class="msg-content-row" @click="() => clickAlarm(item)">
                <div class="msg-content-icon"><svg-icon class="message-icon" icon-class="message-notice"></svg-icon></div>
                <div class="msg-content-text">
                  <div class="msg-content-text-row"><span class="content-label">通知时间：</span><span>{{ item.time }}</span></div>
                  <div class="msg-content-text-row"><span class="content-label">通知消息：</span><span class="content-info">{{ item.content.content }}</span></div>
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
            <div class="no-msg-text">
              没有新消息
            </div>
          </div>
        </div>
      </div>
      <div class="more-message" v-if="list && list.length > 0">
        <p>
          <span @click="goHomeMessage" class="more-text">
            <i class="more-icon el-icon-d-arrow-right"></i><br/>
            <a
              style="color:#18AFFF;"
              >
              更多
            </a>
          </span>
        </p>
      </div>
    </el-card>
    <audio ref="alarmAudio" :loop="false" src="/static/media/alarm-baritone.mp3" preload="auto"></audio>
    <audio ref="reportAudio" :loop="false" src="/static/media/ding.mp3" preload="auto"></audio>
    <hite-beeper type="websocket" :topics="topic" @beep="loadTotal"></hite-beeper>
  </div>
</template>

<script>
import userService from "@/api/userService";
import { getObject, getArray, tryParse } from "@/utils/index";

export default {
  components: {
  },
  data() {
    return {
      show: false,
      list: [],
      count: 0,
      topic: "notice_message_" + this.$store.getters.userInfo.id,
      theme: 'dark',
      ifLoadingCount: false,
      ifLoadingMessage: false,
    }
  },
  computed: {
  },
  created() {
    this.loadTotal();
  },
  mounted() {
    this.theme = window.localStorage.getItem('theme') || 'light'
    window.addEventListener("themeChange", this.setItemEventHandler)
    window.addEventListener('click', this.windowClickHandler)
  },
  beforeDestroy() {
    window.removeEventListener("themeChange", this.setItemEventHandler)
    window.removeEventListener('click', this.windowClickHandler)
  },
  methods: {
    setItemEventHandler(e) {
      if (e.key === "theme") {
        this.theme = e.newValue
      }
    },
    windowClickHandler(e) {
      if (e.target.className === 'msg-wrapper' || e.target.parentNode?.className === 'msg-wrapper' || e.target.parentNode?.parentNode?.className === 'msg-wrapper') {
        return
      }

      if (!this.$refs.msgCard.$el.contains(e.target)) {
        this.show = false
      }
    },
    async setShow() {
      if (this.show) {
        this.show = false;
      } else {
        this.show = true;
        this.ifLoadingMessage = true;
        try {
          await this.loadList();
        } catch(err) {
          console.error(err);
        }
        this.ifLoadingMessage = false;
      }
    },
    loadList(){
      let params = { pageNum: 1, pageSize: 100, status:"2", sort: { column: "updatedTime", order: "desc" } };
      return userService.pageMessage(params).then(res => {
        if (res.status == 200) {
          for(let row of res.data.rows){
            let content = {};
            try{
              content = JSON.parse(row.content);
            }catch(ex){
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
      }).catch(err => {
        console.log(err);
      })
    },
    loadTotal(data) {
      if (data) {
        const obj = getObject(data);
        const msgList = getArray(obj[this.topic]);
        const voiceConfig = tryParse(msgList[0]);
        const { voiceEnable, noticeType } = voiceConfig;

        // 播放告警声音
        if (this.$store.state.app.supportAutoplayAudio && voiceEnable) {
          if (noticeType === "alarm") {
            this.$refs.alarmAudio.play();
          } else if (noticeType === "report") {
            this.$refs.reportAudio.play();
          }
        }
      }

      if (this.ifLoadingCount) return;

      this.ifLoadingCount = true;

      userService.getMessageCount().then(res => {
        if (res.status == 200) {
          this.count = res.data;
        } else {
          console.log(res);
        }
      }).catch(err => {
        console.log(err);
      }).finally(() => {
        this.ifLoadingCount = false;
      })
    },
    async handleResourceClick(data) {
      const meta = "Resource";
      const formName = this.__getMetaForm(meta, "RESOURCE", "config");
      const { resourceId } = data;

      const { resourceStatus, res } = await this.$isResourceDeleted({
        form: formName,
        id: resourceId,
      });

      if (resourceStatus === "exist") {
        this.$toPage({
          name: "resourceView",
          params: { meta: res.data.metaClass, id: resourceId },
        });
      } else if (resourceStatus === "deleted") {
        this.$message.warning("该资源已删除");
      } else if (resourceStatus === "requestFailed") {
        this.$error("读取资源失败", res);
      }
    },
    clickAlarm(item) {
      userService
        .readMessage(item.id)
        .then((res) => {
          if (res.status == 200) {
            this.show = false;
            this.loadTotal();

            const ifConfigUpdate = item.type === "3";

            if (ifConfigUpdate) {
              this.handleResourceClick(item.content);
            } else {
              this.$toPage({
                name: "alarmDetail",
                params: { id: item.messageId },
              });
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
    clickReport(item) {
      userService.readMessage(item.id).then(res => {
        if (res.status == 200) {
          this.show = false;
          this.loadTotal()
          if (item.content.executeOriginalStatus == "2") {
            this.$toPage({name: 'reportItemsDetail', params:{id: item.messageId}})
          }
        } else {
          // this.$message.error("已读消息失败：" + res.message);
          this.$errorTip("已读消息失败：" + res.message);
          console.log(res);
        }
      }).catch(err => {
        console.log(err);
      })
    },
    readAll(){
      userService.readAllMessage().then(res => {
        if (res.status == 200) {
          this.count = 0;
        } else {
          // this.$message.error("全部已读失败：" + res.message);
          this.$errorTip("全部已读失败：" + res.message);
          console.log(res);
        }
      }).catch(err => {
        console.log(err);
      })
    },
    toAll(){
      this.show = false;
      this.$toPage("message");
    },
    getLevelStatusColor(level) {
      if (level == "1") {
        return this.theme === 'light'? "hint-light": "hint-dark"
      } else if (level == "2") {
        return this.theme === 'light'? "general-light": "general-dark"
      } else if (level == "3") {
        return this.theme === 'light'? "lurgency-light": "lurgency-dark"
      } else if (level == "4") {
        return this.theme === 'light'? "senior-light": "senior-dark"
      } else if (level == "5") {
        return this.theme === 'light'? "urgency-light": "urgency-dark"
      }

      return "";
    },
    goHomeMessage() {
      this.show = false;
      this.$toPage("message");
    },
    closeMsg(item) {
      userService.readMessage(item.id).then(res => {
        if (res.status == 200) {
          this.loadTotal()
          this.loadList()
        } else {
          // this.$message.error("已读消息失败：" + res.message);
          this.$errorTip("已读消息失败：" + res.message);
          console.log(res);
        }
      }).catch(err => {
        console.log(err);
      })
    }
  },
  watch: {
    count: {
      handler(val){
        if (val === 0) {
          this.list = [];
        }
      }
    }
  }
}
</script>

<style lang="scss">
.user-message-container {
  .userbar-badge {
    .el-badge__content.is-fixed {
      border: 0 none;
      top: 8px;
      right: 13px;
      height: 20px;
      line-height: 19px;
    }
  }
  .msg-wrapper {
    width: 32px;
    height: 32px;
    line-height: 32px;
    text-align: center;
    cursor: pointer;
    .hite-msg {
      width: 16px;
      height: 20px;
      vertical-align: middle;
    }
  }

  .msg-card {
    position: absolute;
    width: 400px;
    top: 55px;
    right: 2px;
    z-index: 6000;
    padding: 8px 16px 8px 16px;
    background: var(--basic-bg-color);
    box-shadow: var(--msg-card-box-shadow);
    border: 1px solid var(--msg-card-border-color);

    .el-card__header {
      padding: 0;
      border-bottom: 1px solid var(--msg-card__header_border-bottom);
    }
    .msg-header {
      display: flex;
      justify-content: flex-start;
      align-items: center;
      .msg-header-item {
        height: 38px;
        font-size: 14px;
        font-weight: 400;
        color: var(--msg-header-item-color);
        line-height: 38px;
        display: flex;
        align-items: center;
        .icon-item {
          font-size: 16px;
        }
      }
    }
    .msg-body {
      max-height: 462px;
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
          padding: 6px 20px;
          border-radius: 2px 2px 2px 2px;
          position: relative;
          .msg-content-row {
            display: flex;
            justify-content: flex-start;
            align-items: center;
            cursor: pointer;
            .msg-content-icon {
              margin-right: 20px;
              .message-icon {
                width: 24px;
                height: 24px;
              }
            }
            .msg-content-text {
              font-size: 14px;
              font-weight: 400;
              color: var(--basic-font-color);
              line-height: 26px;
              flex: 1;
              overflow: hidden;
              word-break: break-all;
              .msg-content-text-row {
                overflow: hidden;
                .content-label {
                  font-weight: 600;
                  float: left;
                }
                .content-info {
                  word-wrap: break-word;
                  display: block;
                  overflow: hidden;
                }
              }
            }
          }
          .msg-close {
            position: absolute;
            top: 6px;
            right: 6px;
            color: #39ADFF;
            font-size: 12px;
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
            color:#18AFFF;
            margin-bottom: 4px;
            transform: rotate(90deg);
          }
        }
      }
    }
  }

  .urgency-light {
    background: rgba(248, 64, 64, 0.15) !important;
  }
  .senior-light {
    background: rgba(172, 45, 233, 0.15) !important;
  }
  .lurgency-light {
    background: rgba(248, 130, 64, 0.15) !important;
  }
  .general-light {
    background: rgba(242, 235, 64, 0.15) !important;
  }
  .hint-light {
    background: rgba(68, 178, 255, 0.15) !important;
  }
  .urgency-dark {
    background: rgba(248, 64, 64, 0.2) !important;
  }
  .senior-dark {
    background: rgba(172, 45, 233, 0.2) !important;
  }
  .lurgency-dark {
    background: rgba(248, 130, 64, 0.2) !important;
  }
  .general-dark {
    background: rgba(242, 235, 64, 0.2) !important;
  }
  .hint-dark {
    background: rgba(68, 178, 255, 0.2) !important;
  }
}
</style>
