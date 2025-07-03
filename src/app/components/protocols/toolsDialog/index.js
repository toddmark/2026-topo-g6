import pingTool from "../ping/index.vue";
import snmpTool from "../snmp/index.vue";
import sshTool from "../ssh/index.vue";
import telnetTool from "../telnet/index.vue";
import onvifTool from "../onvif/index.vue";
import snmpConnTool from "../snmpConn/index.vue";
import webTool from "../web/index.vue";
import winrmTool from "../winrm/index.vue";
import wmicTool from "../wmic/index.vue";
import opcuaTool from "../opcua/index.vue";
import mongodbTool from "../mongodb/index.vue";
import httpTool from "../http/index.vue";
import jedisTool from "../jedis/index.vue";
import jmxTool from "../jmx/index.vue";
import mqttTool from "../mqtt/index.vue";
import jdbcTool from "../jdbc/index.vue";
import ipmiTool from "../ipmi/index.vue";
import sqlTool from "../sql/index.vue";
import hiviewTool from "../hiview/index.vue";

export default {
  name: "ToolsDialog",
  components: {
    pingTool,
    snmpTool,
    sshTool,
    telnetTool,
    onvifTool,
    snmpConnTool,
    webTool,
    winrmTool,
    wmicTool,
    opcuaTool,
    mongodbTool,
    httpTool,
    jedisTool,
    jmxTool,
    mqttTool,
    jdbcTool,
    ipmiTool,
    sqlTool,
    hiviewTool,
  },
  props: {
    config: {
      type: Object,
    },
  },
  computed: {
    componentName() {
      const name = this.config.tool.name;
      const compName = name ? `${name}-tool` : name;

      return compName;
    },
  },
};
