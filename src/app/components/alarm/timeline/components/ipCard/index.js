import { formateDate } from "../../utils";
import { getIpAlarmCurrentValue } from "./utils";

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
      const level = data.alarmLevel;
      return this.__getAlarmLevelBorder(level);
    },
    getAlarmLevelColor({ data }) {
      const { alarmLevel } = data;
      return this.__getAlarmLevelColor(alarmLevel);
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
    getIpAlarmCurrentValue,
  },
};
