import Vue from 'vue';
const files = require.context('@/app/form/material', true, /config.js$/);

const cache = new Map();
const types = [];
const layout = [];
const basic = [];
const advanced = [];

const warehouse = {
  boxes: {"layout": layout, "basic": basic ,"advanced": advanced },
  getConfig(type){
    return cache.get(type);
  },
  getMaterial(select, form) {
    let config = cache.get(select.type);
    let data = config.data;
    data.type = select.type;
    data.name = config.type;
    data.label = config.label;
    data.view = config.view;
    data.cell = config.cell;
    data.setting = config.setting;
    data.drag = config.drag;
    let item = JSON.parse(JSON.stringify(data));
    return item;
  }
}

init();

function init(){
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

  if(config.disabled){
    return;
  }
  let type = name;
  if (config.type != null) {
    type = config.type;
  }
  config.type = type;
  config = Object.assign({view:"view", cell:"view", drag:"drag", setting: "setting"},config);

  let material = registComponent(config, data, url);
  cache.set(config.type, material);

  types.push({ value: config.type, label: config.label });
  if (config.category === "layout") {
    putMaterial(layout, config);
  } else if (config.category === "basic") {
    putMaterial(basic, config);
  } else if (config.category === "advanced") {
    putMaterial(advanced, config);
  }
}

function putMaterial(array, material) {
  array.push(material);
  var compare = function (x, y) {
    if (x.index < y.index) {
      return -1;
    } else if (x.index > y.index) {
      return 1;
    } else {
      return 0;
    }
  }
  array.sort(compare);
  return array;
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
  return material;
}

export default warehouse;
