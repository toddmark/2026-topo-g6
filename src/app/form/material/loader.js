import Vue from 'vue';
import warehouse from './warehouse';
const files = require.context('@/app/form/material', true, /config.js$/);

const loader = {
}

load();

function load() {
  for (let src of files.keys()) {
    let url = src.replace("./", "");
    let name = url.replace("/config.js", "");
    let info = require(`@/app/form/material/${url}`).default;
    registMaterial(info, url, name);
  };
}

function registMaterial(info, url, name) {
  let config = JSON.parse(JSON.stringify(info));
  let data = config.data;
  delete config.data;

  if (config.disabled) {
    return;
  }
  let type = name;
  if (config.type != null) {
    type = config.type;
  }
  config.type = type;
  config = Object.assign({ view: "view", cell: "view", drag: "drag", setting: "setting" }, config);

  let material = registComponent(config, data, url);
  warehouse.publish(config, material);
}

function registComponent(config, data, url) {
  data = Object.assign({ readonly: false, hidden: false, }, data);

  let viewKey = "form-" + config.type + "-view";
  let cellKey = "form-" + config.type + "-cell";
  let dragKey = "form-" + config.type + "-drag";
  let settingKey = "form-" + config.type + "-setting";

  let tmp = url.replace("config.js", "");
  let vUrl = tmp + config.view + ".vue";
  let cUrl = tmp + config.cell + ".vue";
  let dUrl = tmp + config.drag + ".vue";
  let sUrl = tmp + config.setting + ".vue";
  let view = (resolve) => require([`@/app/form/material/${vUrl}`], resolve);
  let cell = (resolve) => require([`@/app/form/material/${cUrl}`], resolve);
  let drag = (resolve) => require([`@/app/form/material/${dUrl}`], resolve);
  let setting = (resolve) => require([`@/app/form/material/${sUrl}`], resolve);

  let material = {
    type: config.type,
    label: config.label,

    scripts: config.scripts,

    view: viewKey,
    cell: cellKey,
    drag: dragKey,
    setting: settingKey,

    data: data,
    init: config.init
  };
  Vue.component(viewKey, view);
  console.log(viewKey, view);
  Vue.component(cellKey, cell);
  Vue.component(dragKey, drag);
  console.log(dragKey, drag);
  Vue.component(settingKey, setting);
  console.log(settingKey, setting);
  return material;
}

export default loader;
