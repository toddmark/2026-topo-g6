import pingTool from "../tools/ping.vue";
import snmpTool from "../tools/snmp.vue";
import sshTool from "../tools/ssh.vue";

export default {
  name: "ToolsDialog",
  components: {
    pingTool,
    snmpTool,
    sshTool,
  },
  props: {
    config: {
      type: Object,
      default: () => getDefaultConfig()
    },
  },
  computed: {
    componentName() {
      const name = this.config.tool.name;
      const compName = name ? `${name}-tool` : name;
      
      return compName;
    }
  },
}