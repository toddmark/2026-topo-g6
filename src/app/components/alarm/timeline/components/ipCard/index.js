import { formateDate } from "../../utils";

export default {
  name: "IpCard",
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
    getWhitelistedContent({ data }) {
      const whitelisted = data.alarmValue
        ? JSON.parse(data.alarmValue).whitelisted
        : false;

      if (whitelisted && data.detectorExpression) {
        return `[${data.detectorExpression.ip}][${data.detectorExpression.mac}][${data.detectorExpression.linkIp}][${data.detectorExpression.linkPort}]`;
      }

      return "";
    },
    getCurrentDataContent({ data }) {
      const alarmValue = data.alarmValue ? JSON.parse(data.alarmValue) : null;

      return alarmValue
        ? "[" +
            alarmValue.ip +
            "][" +
            alarmValue.mac +
            "][" +
            alarmValue.linkIp +
            "][" +
            alarmValue.linkPort +
            "]"
        : "";
    },
  },
};
