import Vue from "vue";
import { name2Config } from "@/app/components/protocols/utils/config";
import { protocol2Name } from "./config";

export const getProtocolsComponents = () => {
  const files = require.context("@/app/components/credential/protocols", true, /index.vue$/);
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

export const handleGoback = ({ vm }) => {
  return new Promise((resolve) => {
    if (vm.unsave) {
      vm.$hiteConfirm("有数据未保存，要返回吗?", "提示", {
        confirmButtonText: "继续",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(resolve)
        .catch(() => {
          vm.$message({
            type: "info",
            message: "已取消操作",
          });
        });
    } else {
      resolve();
    }
  });
};

export const getTestConfig = ({ protocol, form }) => {
  const name = protocol2Name[protocol];
  const config = name2Config(name);

  if (!config) return;

  if (name === "snmp_conn") {
    config.params.oid = "1.3.6.1.2.1.1.2.0";
    config.params.handlerType = 1;
    config.params.port = 161;
    config.props = {
      visitKeyItems: JSON.parse(JSON.stringify(form)),
    };
    config.visible = true;
  } else if (name === "ssh") {
    const { username: userName, password, port, protocol } = form.parameters;
    config.params.userName = userName;
    config.params.password = password;
    config.params.port = port;
    config.params.protocol = protocol;

    config.visible = true;
  } else if (name === "winrm") {
    const { username: userName, password, port } = form.parameters;
    config.params.userName = userName;
    config.params.password = password;
    config.params.port = port;

    config.visible = true;
  } else if (name === "wmic") {
    const { username: userName, password } = form.parameters;
    config.params.userName = userName;
    config.params.password = password;

    config.visible = true;
  } else if (name === "onvif") {
    const { username, password, port } = form.parameters;
    config.params.username = username;
    config.params.password = password;
    config.params.port = port;
    config.params.credential = form.name;

    config.props.showVideo = false;
    config.props.showExcuteResult = true;
    config.props.showCredential = false;

    config.visible = true;
  } else if (name === "opcua") {
    const {
      username,
      password,
      port,
      protocol,
      opcuaAuthType,
      opcuaSecurityPolicy,
      opcuaMessageSecurityMode,
    } = form.parameters;
    config.params.username = username;
    config.params.password = password;
    config.params.port = port;
    config.params.protocol = protocol;
    config.params.opcuaAuthType = opcuaAuthType;
    config.params.opcuaSecurityPolicy = opcuaSecurityPolicy;
    config.params.opcuaMessageSecurityMode = opcuaMessageSecurityMode;

    config.visible = true;
  } else if (name === "telnet") {
    const { username, password, port } = form.parameters;
    config.params.userName = username;
    config.params.password = password;
    config.params.port = port;

    config.visible = true;
  } else if (name === "mongodb") {
    const { username: username, password, port, database } = form.parameters;
    config.params.username = username;
    config.params.password = password;
    config.params.port = port;
    config.params.database = database;

    config.visible = true;
  } else if (name === "http") {
    const { username: username, password, port, resource } = form.parameters;
    config.params.username = username;
    config.params.password = password;
    config.params.port = port;
    config.params.resource = resource;

    config.visible = true;
  } else if (name === "jedis") {
    const { username: username, password, port } = form.parameters;
    config.params.username = username;
    config.params.password = password;
    config.params.port = port;

    config.visible = true;
  } else if (name === "jmx") {
    const { username: username, password, port } = form.parameters;
    config.params.username = username;
    config.params.password = password;
    config.params.port = port;

    config.visible = true;
  } else if (name === "mqtt") {
    const { username: username, password, port } = form.parameters;
    config.params.username = username;
    config.params.password = password;
    config.params.port = port;

    config.visible = true;
  } else if (name === "jdbc") {
    const {
      username: username,
      password,
      port,
      database,
      resource,
    } = form.parameters;
    config.params.username = username;
    config.params.password = password;
    config.params.port = port;
    config.params.database = database;
    config.params.resource = resource;

    config.visible = true;
  }

  return config;
};
