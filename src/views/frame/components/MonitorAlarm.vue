<template>
  <div class="new-device-msg-container" v-show="count > 0">
    <el-badge
      class="userbar-badge"
      :class="getClassName()"
      :value="count"
      :max="99"
    >
      <div class="msg-wrapper" @click="toMonitorAlarmPage">
        <i class="iconfont hite-msg">&#xe6c9;</i>
      </div>
    </el-badge>
  </div>
</template>
<script>
const levelMap = {
  5: {
    label: "紧急",
    class: "userbar-badge-urgency",
  },
  4: {
    label: "高级",
    class: "userbar-badge-senior",
  },
  3: {
    label: "普通",
    class: "userbar-badge-lurgency",
  },
  2: {
    label: "警告",
    class: "userbar-badge-general",
  },
  1: {
    label: "提示",
    class: "userbar-badge-hint",
  },
};

export default {
  name: "MonitorAlarm",
  data() {
    return {
      count: 0,
      maxAlarmLevel: 1,
    };
  },
  created() {
    this.loadTotal();
  },
  methods: {
    loadTotal() {
      this.count = 80;
      this.maxAlarmLevel = 5;
    },
    getClassName() {
      if (this.maxAlarmLevel != null) {
        const config = levelMap[this.maxAlarmLevel];
        if (config) {
          return config.class;
        }
      }

      return "";
    },
    toMonitorAlarmPage() {
      // this.$toPage({
      //   name: "alarmHistoryPage"
      // });
    },
  },
};
</script>
<style lang="scss" scoped>
::v-deep {
  .userbar-badge-urgency {
    .el-badge__content {
      background-color: #f84040;
    }
  }
}
::v-deep {
  .userbar-badge-senior {
    .el-badge__content {
      background-color: #ac2de9;
    }
  }
}

::v-deep {
  .userbar-badge-lurgency {
    .el-badge__content {
      background-color: #f88240;
    }
  }
}

::v-deep {
  .userbar-badge-general {
    .el-badge__content {
      background-color: #f2eb40;
    }
  }
}

::v-deep {
  .userbar-badge-lurgency {
    .el-badge__content {
      background-color: #44b2ff;
    }
  }
}
</style>
