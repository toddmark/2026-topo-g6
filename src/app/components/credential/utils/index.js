import Vue from "vue";

export const handleProtocolChange = ({ form, protocol }) => {
  form.parameters = {};

  // 由于 parameters 的参数是动态添加的，vue不会监听里面值的变更来更新view
  // 所以需要 $set
  if (protocol === "ssh") {
    Vue.set(form.parameters, "port", "22");
    Vue.set(form.parameters, "protocol", "-1");
  } else if (protocol === "snmp") {
    Vue.set(form.parameters, "port", "161");
    Vue.set(form.parameters, "snmpVersion", "2c");
    Vue.set(form, "resourceClass", "Resource");
  } else if (protocol === "jdbc") {
    Vue.set(form.parameters, "port", "3306");
  } else if (protocol === "wmi") {
    Vue.set(form.parameters, "port", "3306");
  } else if (protocol === "winrm") {
    Vue.set(form.parameters, "port", "5985");
  } else if (protocol === "opcua") {
    Vue.set(form.parameters, "port", "4840");
    Vue.set(form.parameters, "opcuaAuthType", 2);
    Vue.set(form.parameters, "opcuaSecurityPolicy", "None");
    Vue.set(form.parameters, "opcuaMessageSecurityMode", 1);
  } else if (protocol === "onvif") {
    Vue.set(form.parameters, "port", void 0);
  } else if (protocol === "telnet") {
    Vue.set(form.parameters, "port", "23");
  } else if (protocol === "mongodb") {
    Vue.set(form.parameters, "port", "27017");
  } else if (protocol === "http") {
    Vue.set(form.parameters, "port", "8086");
  } else if (protocol === "jedis") {
    Vue.set(form.parameters, "port", "6379");
  } else if (protocol === "jmx") {
    Vue.set(form.parameters, "port", "9092");
  } else if (protocol === "mqtt") {
    Vue.set(form.parameters, "port", "1883");
  } else {
    Vue.set(form.parameters, "port", void 0);
  }
};

export const getProtocolsComponents = () => {
  const files = require.context(
    "@/app/components/credential/protocols",
    true,
    /index.vue$/
  );
  const protocolsComponents = files
    .keys()
    .reduce((protocolsComponents, filePath) => {
      const match = filePath.match(/\.\/([^/]+)\//);

      if (!match) return protocolsComponents;

      const component = files(filePath).default;
      const componentName = component.name || match[1];

      protocolsComponents[componentName] = component;

      return protocolsComponents;
    }, {});

  return protocolsComponents;
};
