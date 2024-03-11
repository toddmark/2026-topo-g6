import pingTool from "../ping/index.vue";
import snmpTool from "../snmp/index.vue";
import sshTool from "../ssh/index.vue";
import telnetTool from "../telnet/index.vue";
import onvifTool from "../onvif/index.vue";
import snmpTestTool from "../snmpTest/index.vue";
import webTool from "../web/index.vue";

export default {
  name: "ToolsDialog",
  components: {
    pingTool,
    snmpTool,
    sshTool,
    telnetTool,
    onvifTool,
    snmpTestTool,
    webTool,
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
