import { name2Config } from "@/app/components/protocols/utils/config";
import { protocol2Name } from "./config";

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
  } else if (name === "wmic" || name ==='ipmi') {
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
    const { username: username, password, port, resource, location } = form.parameters;
    config.params.username = username;
    config.params.password = password;
    config.params.port = port;
    config.params.resource = resource;
    config.params.location = location;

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
