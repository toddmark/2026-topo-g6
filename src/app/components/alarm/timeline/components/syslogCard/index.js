import { formateDate } from "../../utils";

export default {
  name: "SyslogCard",
  props: {
    data: {
      type: Object,
      default: () => {},
    },
  },
  methods: {
    getLevelStatusOuterBorder({ data }) {
      const level = data.alarmStatus === "RECOVER" ? -1 : data.alarmLevel;

      if (level == -1) {
        return this.__getAlarmLevelBorder(0);
      }
      return this.__getAlarmLevelBorder(level);
    },
    getAlarmLevelColor({ data }) {
      const { alarmStatus, alarmLevel } = data;

      return alarmStatus === "RECOVER"
        ? "default"
        : this.__getAlarmLevelColor(alarmLevel);
    },
    toAlarmDetail({ data }) {
      this.$toPage({ name: "alarmDetail", params: { id: data.id } });
    },
    toResourceDetail({ data }) {
      this.$toPage({ name: "resourceDetail", params: { id: data.resourceId } });
    },
    formateDate,
  },
};
