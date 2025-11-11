<template>
  <div v-if="visible" class="alarm-right-ring-contextmenu">
    <!-- -->
    <p class="title">最低告警等级:</p>
    <ul class="ul">
      <li class="li" v-for="item in list" :key="item.value" :data-value="item.value"
        @click="setAlarmCountConfig(item.value)" :class="item.value == alarmLevelRingConfig ? 'active' : ''">
        <span class="circle"></span>
        <span class="text" :style="`background: ${item.color}; color: ${renderTextColor(item.color, item.value)};`">{{ item.label }}</span>
      </li>
    </ul>
  </div>
</template>

<script>
import alarmService from "@/api/monitor/alarmService";
export default {
  name: "AlarmCountContextMenu",
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    list: {
      type: Array,
      default: () => [],
    },
    alarmLevelRingConfig: {
      type: Number,
      default: "",
    },
  },
  data() {
    return {};
  },

  mounted() {
    document.body.addEventListener("click", this.handleClick);
  },
  beforeDestroy() {
    document.body.removeEventListener("click", this.handleClick);
  },

  methods: {
    handleClick(event) {
      this.$emit("updateVisible", false);
    },
    setAlarmCountConfig(val) {
      alarmService.setAlarmLevelRingConifg(val).then((res) => {
        if (res.status === 200) {
          this.$success("操作成功");
          this.$emit("setAlarmCountConfig", Number(val));
        }
      });

      let historyPageVue = this.$route.matched.filter(
        (item) => item.name === "alarmHistoryPage"
      );
      if (historyPageVue.length > 0) {
        historyPageVue = historyPageVue[0];
        this.$route.params.alarmLevelRingConfig = val;
        const historyVm = historyPageVue.instances.default;

        historyVm.initQueryCondition().then(() => {
          historyVm.initTreeSelected()
          historyVm.$refs.table.reloadData()
        })
      }
    },
    renderTextColor(color, value) {
      if (value == 5) {
        return "#5E4A0A";
      }
      return '#fff';
    }
  },
};
</script>
<style lang="scss" scoped>
.alarm-right-ring-contextmenu {
  position: absolute;
  right: -100px;
  top: 40px;
  z-index: 9999;
  width: 150px;
  background-color: var(--basic-bg-color);
  border-radius: 4px;
  box-shadow: 0px 0px 6px 0px rgba(0, 0, 0, 0.2);
  border-radius: 0px 0px 0px 0px;
  border: 1px solid #e0e3ea;

  .title {
    color: var(--basic-font-color);
    margin: 10px;
    margin-left: 22px;
    margin-top: 15px;
    margin-bottom: 0;
  }

  .ul {
    margin: 0;
    padding: 4px;
  }

  .li {
    margin: 0;
    padding: 0;
    padding-left: 12px;
    padding-top: 5px;
    padding-bottom: 5px;
    height: 34px;
    line-height: 22px;
    border-radius: 6px;

    &.active {
      .circle {
        background: #46A0FC;
        border: none;

        &::after {
          content: "";
          display: block;
          position: relative;
          left: 5px;
          top: 5px;
          width: 6px;
          height: 6px;
          background: #fff;
          border-radius: 50%;
        }
      }
    }

    .circle {
      display: inline-block;
      width: 16px;
      height: 16px;
      background: rgba(255, 255, 255, 0.9);
      border-radius: 50%;
      border: 1px solid #DDDFE4;
      overflow: hidden;
      vertical-align: middle;
    }

    .text {
      display: inline-block;
      text-align: center;
      width: 90px;
      height: 24px;
      line-height: 24px;
      border-radius: 4px;
      color: #fff;
    }

    &:hover {
      background-color: var(--alarm-detail-message-tooltip-bg);
    }

    cursor: pointer;
  }
}
</style>
