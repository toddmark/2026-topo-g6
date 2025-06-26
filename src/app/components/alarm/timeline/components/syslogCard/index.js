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
      const { resourceId: id, resourceClass: metaClass } = data;
      this.$toResourceDetail({ id, metaClass });
    },
    formateDate,
    //http://192.168.7.24:8585/browse/NMS2-8187
    getLogContent({ data }) {
      let result = data.alarmValue ? JSON.parse(data.alarmValue).label : "";
      if (!result) {
        result = JSON.parse(data.alarmValue).content;
      }
      return result;
    },
  },
};
