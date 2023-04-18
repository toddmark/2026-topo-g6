// import Vue from 'vue';
// const files = require.context('@/app/form/material', true, /config.js$/);

const cache = new Map();
const boxes = {"layout": [], "basic": [] ,"advanced": [] }

const warehouse = {
  boxes: boxes,
  getConfig: getConfig,
  getMaterial(select, form) {
    let config = getConfig(select.type);
    let data = config.data;
    data.type = select.type;
    data.name = config.type;
    data.label = config.label;
    data.view = config.view;
    data.cell = config.cell;
    data.setting = config.setting;
    data.drag = config.drag;
    data.scripts = {};
    debugger;
    let item = JSON.parse(JSON.stringify(data));
    return item;
  },
  publish: publish,
}

function getConfig(type){
  return cache.get(type);
}

function publish(config, material){
  cache.set(config.type, material);
  if (config.category === "layout") {
    publishMaterial(boxes.layout, config);
  } else if (config.category === "basic") {
    publishMaterial(boxes.basic, config);
  } else if (config.category === "advanced") {
    publishMaterial(boxes.advanced, config);
  }
}

function publishMaterial(array, config) {
  array.push(config);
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

export default warehouse;
