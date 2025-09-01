import resourceService from "@/api/cmdb/resourceService";
import store from "@/store/index.js";
import { Message } from 'element-ui';

function beforeLoad(form, data, mode) {
  return new Promise((resolve, reject) => {
    try {
      let scriptText = getScriptText("beforeLoad", form.scripts, form.scripts);
      if (scriptText != null) {
        try {
          (new Function("form", "data", "mode", "sysServices",  "utils", "resolve", "reject",
            scriptText)(form, data, mode, buildSysServices(null),  getUtils(), resolve, reject));
        } catch (err) {
          console.warn("form page validate script error", err);
        }
      } else {
        resolve({});
      }
    } catch (err) {
      console.warn("form page validate script error", err);
      reject(err);
    }
  });
}

function onLoad(form, data, mode, cb) {
  let scriptText = getScriptText("onLoad", form.scripts, form.scripts);
  if (scriptText != null) {
    try {
      (new Function("form", "data", "mode", "sysServices", "utils",
        scriptText)(form, data, mode, buildSysServices(cb), getUtils()));
    } catch (err) {
      console.warn("form page onLoad script error", err);
    }
  }
}

function beforeValidate(form, data, mode) {
  let scriptText = getScriptText("beforeValidate", form.scripts, form.scripts);
  try {
    (new Function("form", "data", "mode", "sysServices", "utils",
      scriptText)(form, data, mode, buildSysServices(null), getUtils()));
  } catch (err) {
    console.warn("form page beforeValidate script error", err);
  }
}

function getUtils() {
  return { findElementByName: findElementByName, findElementByProperty: findElementByProperty, getEnum: getEnum, showWarning };
}

function findElementByName(form, name) {
  if (form != null) {
    return find(form.elements, name);
  }
  return null;
}

function getEnum(name) {
  const dictionaryCache = store.getters.dictionaryInfo;
  return dictionaryCache[name];
}

function showWarning(msg) {
  Message({
    message: msg,
    type: 'warning'
  });
}
function find(arr, name) {
  if (arr != null && arr.length > 0) {
    for (let item of arr) {
      if (item.name == name) {
        return item;
      }
      let fd = find(item.children, name);
      if (fd != null) {
        return fd;
      }
    }
  }

  return null;
}

function findElementByProperty(form, property) {

}

function formValidate(form, data, mode) {
  return new Promise((resolve, reject) => {
    try {
      let scriptText = getScriptText("validate", form.scripts, form.scripts);
      if (scriptText != null) {
        try {
          (new Function("form", "data", "mode", "sysServices", "resolve", "reject",
            scriptText)(form, data, mode, buildSysServices(null), resolve, reject));
        } catch (err) {
          console.warn("form page validate script error", err);
        }
      } else {
        resolve(true);
      }
    } catch (err) {
      console.warn("form page validate script error", err);
      reject(err);
    }
  });
}

function beforeSubmit(form, data, mode) {
  let scriptText = getScriptText("beforeSubmit", form.scripts, form.scripts);
  if (scriptText != null) {
    try {
      (new Function("form", "data", "mode", "sysServices",
        scriptText)(form, data, mode, buildSysServices(null)));
    } catch (err) {
      console.warn("form page beforeSubmit script error", err);
    }
  }
}

function elementScript(element, form,  method, value, params,  formScripts, data, mode, otherParams = {}) {
  try {
    const { vm } = otherParams;
    let scriptText = getScriptText(method, element.scripts, formScripts);
    if (scriptText != null) {
      new Function("element", "form", "value", "params", "data", "mode", "sysServices","utils", "vm",
        scriptText)(element, form, value, params, data, mode, buildSysServices(null), getUtils(), vm
        );
    }
  } catch (err) {
    console.warn(method + " script error", err);
  }
}

function validate(element, data, formScripts, mode, resolve, reject) {
  try {
    let scriptText = getScriptText("validate", element.scripts, formScripts);
    if (scriptText != null) {
      new Function("data", "mode", "sysServices", "resolve", "reject",
        scriptText)(data, mode, buildSysServices(null), resolve, reject);
    } else {
      resolve(true);
    }
  } catch (err) {
    console.warn("validate script error", err);
    reject(false);
  }
}

function getScriptText(key, scripts, formScripts) {
  if (scripts == null || scripts[key] == null || scripts[key].script == null || scripts[key].script.trim().length == 0) {
    return null;
  }
  let scriptText = scripts[key].script;
  if (formScripts != null) {
    let methods = Object.keys(formScripts);
    for (let method of methods) {
      if (method == "beforeLoad" || method == "onLoad" || method == "beforeValidate" || method == "validate" || method == "beforeSubmit") {
        continue;
      }
      let script = formScripts[method];
      if (script != null) {
        let text = script.script;
        if (text != null && text.length > 0) {
          text = "\nfunction " + method + "(" + script.parameters + "){\n" + text + "\n}\n";
          scriptText = scriptText + text;
        }
      }
    }
  }
  return scriptText;
}

function buildSysServices(callback) {
  // let sys = {callback: callback, message: this.$message, fresh: this.$forceUpdate };
  let sys = { callback: callback, resourceService: resourceService };
  return sys;
}

export default {
  beforeLoad,
  onLoad,
  beforeValidate,
  formValidate,
  beforeSubmit,
  elementScript: elementScript,
  validate: validate,
  getUtils: getUtils,
}
