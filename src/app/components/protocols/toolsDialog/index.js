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
    opcuaTool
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
