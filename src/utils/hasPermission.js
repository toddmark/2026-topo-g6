//* 这个页面收纳 hportal 下的各种权限控制场景
const PermissionCheck = {};

//src\app\resource\db\discoveryMixin.js
PermissionCheck.hasDiscovery = ({ metaName, self }) => {
  //权限控制
  const permissions = self.$store.getters.permissions;
  if (self.isRoleTopo) {
    return false;
  }

  if (permissions) {
    if (!permissions.includes(`cmdb:resource:${metaName}:discover`)) {
      return false;
    }
  }
  //ipDevice、snmpDevice和unknownSwitch特殊处理，
  const includeMetas = ["ipDevice", "snmpDevice", "unknownSwitch"]
  if (includeMetas.includes(metaName)) {
    return true;
  }


  return (
    !self.__isMeta(metaName, "Link") &&
    !self.__isMeta(metaName, "Subnet") &&
    !self.__isMeta(metaName, "device") &&
    !self.__isMeta(metaName, "database") &&
    !self.__isMeta(metaName, "middleware")
  );
};

PermissionCheck.hasTopoAdd = ({ self }) => {
  const permissions = self.$store.getters.permissions;
  if (permissions) {
    return permissions.includes(`monitor:topology:add`);
  }
};

PermissionCheck.hasResourceAdd = ({ metaName = "network", self }) => {
  const permissions = self.$store.getters.permissions;
  if (self.isRoleTopo) {
    return false;
  }
  if (permissions) {
    return permissions.includes(`cmdb:resource:${metaName}:add`);
  }
};

PermissionCheck.hasResourceDelete = ({ metaName = "network", self }) => {
  const permissions = self.$store.getters.permissions;
  if (self.isRoleTopo) {
    return false;
  }
  if (permissions) {
    return permissions.includes(`cmdb:resource:${metaName}:del`);
  }
};

PermissionCheck.hasStormAdd = ({ metaName = "network", self }) => {
  const permissions = self.$store.getters.permissions;
  if (permissions) {
    return permissions.includes("monitor:netStorm:add");
  }
};

// 拓扑图元右键，常用工具
PermissionCheck.hasCommonTools = ({ metaName = "network", self }) => {
  const permissions = self.$store.getters.permissions;
  if (permissions) {
    return permissions.includes("operation:tool:view") && permissions.includes("resource:credential:view");
  }
};

PermissionCheck.isResourceRole = ({ metaName = "network", self }) => {
  if (self.isRoleTopo) {
    return true;
  }
  return self.$isResourceRole();
};

PermissionCheck.hasCredential = ({ metaName = "network", self }) => {
  const permissions = self.$store.getters.permissions;
  if (permissions) {
    return permissions.includes("resource:credential:view");
  }
};

export default PermissionCheck;
