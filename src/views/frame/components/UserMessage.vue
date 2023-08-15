<template>
  <div>
    <el-badge class="userbar-badge" :value="count" :max="99">
      <div class="msg-wrapper" @click="setShow">
        <svg-icon icon-class="hite-msg"></svg-icon>
      </div>
    </el-badge>
    <el-card v-show="show" style="position: absolute; width: 400px; top: 55px; right: 2px; z-index: 99;">
      <div slot="header">
        <el-button style="float: left; padding: 3px 0" type="text" @click="readAll">全部已读</el-button>
        <el-button style="float: left; padding: 3px 0" type="text" @click="toAll">全部消息</el-button>
      </div>
      <span v-for="(item, index) in list" :key="index">
        <div class="notice-message">
          <el-row v-if="item.type == 'alarm'" :span="24" @click.native="() => clickAlarm(item)">
            <el-col :span="3"><svg-icon icon-class="message-alarm"></svg-icon></el-col>
            <el-col :span="21">
              <div>告警时间: {{ item.createdTime }}</div>
              <div>告警名称: {{ item.title }}</div>
            </el-col>
          </el-row>
          <el-row v-else>
            <el-col :span="3"><svg-icon icon-class="message-notice"></svg-icon></el-col>
            <el-col :span="21">
              <div>消息时间: {{ item.createdTime }}</div>
              <div>消息名称: {{ item.title }}</div>
            </el-col>
          </el-row>
        </div>
      </span>
    </el-card>
    <hite-beeper v-show="false" type="websocket" :topics="'notice_message'" @beep="loadTotal"></hite-beeper>
  </div>
</template>

<script>
import userService from "@/api/userService";

export default {
  components: {
  },
  data() {
    return {
      show: false,
      list: [{ id: 11, createdTime: "111", type:"alarm", title: "fdafadf", level: 1}],
      count: 0,
      topic: "notice_message_" + this.$store.getters.userInfo.id,
    }
  },
  computed: {
  },
  created() {
    this.loadTotal();
  },
  mounted() {
  },
  methods: {
    setShow() {
      if (this.show) {
        this.show = false;
      } else {
        let params = { pageNum: 1, pageSize: 1000000, status:"1", sort: { column: "updatedTime", order: "desc" } };
        userService.pageMessage(params).then(res => {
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
            this.$message.error("读取消息失败：" + res.message);
            console.log(res);
          }
        }).catch(err => {
          console.log(err);
        })
        this.show = true;
      }
    },
    loadTotal() {
      userService.getMessageCount(0).then(res => {
        if (res.status == 200) {
          this.count = res.data;
        } else {
          console.log(res);
        }
      }).catch(err => {
        console.log(err);
      })
    },
    clickAlarm(item){
      userService.readMessage(item.id).then(res => {
        if (res.status == 200) {
          this.$toPage("fadfadf", )
        } else {
          this.$message.error("已读消息失败：" + res.message);
          console.log(res);
        }
      }).catch(err => {
        console.log(err);
      })
      
    },
    readAll(){
      userService.readAllMessage().then(res => {
        if (res.status == 200) {
          this.list.splice(0, this.list.length);
        } else {
          this.$message.error("全部已读失败：" + res.message);
          console.log(res);
        }
      }).catch(err => {
        console.log(err);
      })
    },
    toAll(){
      this.$toPage("message");
    }
  }
}
</script>

<style lang="scss" scoped>
.userbar-badge {
  .msg-wrapper {
    width: 32px;
    height: 32px;
    line-height: 32px;
    text-align: center;
    background: rgba(199, 208, 229, 0.1);
    border-radius: 4px 4px 4px 4px;
  }
}

.notice-message {
  background-color: rgba(45, 158, 237, 0.15);
  ;
  border-radius: 4px;
  width: 360px;
  height: 86px;
}
</style>
