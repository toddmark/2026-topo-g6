function runOnLoad(mode, user, form, formData, orphanage, callback, sys) {
  let name = "PAGE/onLoad";
  if (form.scriptMap != null && form.scriptMap.hasOwnProperty(name)
    && form.scriptMap[name] != null && form.scriptMap[name] != "") {
    let scriptText = getScriptText(form.scriptMap[name], form.scriptTree.custom_functions);
    if (scriptText != "") {
      let fields = {}
      try {
        (new Function("mode", "user", "fields", "formData", "sysServices", "temp",
          scriptText)(mode, user, fields, formData, buildSysServices(callback, sys), orphanage));
      } catch (err) {
        console.warn("form page onLoad script error", err);
      }
    }
  }
}

function getScriptText(scriptText, customFunctions) {
  if (customFunctions != null) {
    let ks = Object.keys(customFunctions);
    for (let k of ks) {
      let f = customFunctions[k];
      if (f != null && f.trim() != "") {
        f = "\nfunction " + k + "{\n" + f + "\n}\n";
        scriptText = scriptText + f;
      }
    }
  }
  return scriptText;
}

function runBeforeValidate(mode, user, form, formData, sys) {
  let name = "PAGE/beforeValidate";
  if (form.scriptMap != null && form.scriptMap.hasOwnProperty(name)
    && form.scriptMap[name] != null && form.scriptMap[name] != "") {
    let scriptText = getScriptText(form.scriptMap[name], form.scriptTree.custom_functions);
    let fields = {}
    try {
      (new Function("mode", "user", "fields", "formData", "sysServices",
        scriptText)(mode, user, fields, formData, buildSysServices(null, sys)));
    } catch (err) {
      console.warn("form page runBeforeValidate script error", err);
    }
  }
}

function runPageValidate(mode, user, form, formData, sys) {
  return new Promise((resolve, reject) => {
    try {
      let name = "PAGE/validate";
      if (form.scriptMap != null && form.scriptMap.hasOwnProperty(name) && form.scriptMap[name] != null && form.scriptMap[name] != "") {
        let scriptText = getScriptText(form.scriptMap[name], form.scriptTree.custom_functions);
        let fields = {}
        try {
          (new Function("mode", "user", "fields", "formData", "sysServices", "resolve", "reject",
            scriptText)(mode, user, fields, formData, buildSysServices(null, sys), resolve, reject));
        } catch (err) {
          console.warn("form page validate script error", err);
        }
      } else {
        resolve(true);
      }
    } catch (err) {
      console.warn(name + " script error", err);
      reject(err);
    }
  });
}

function runBeforeSubmit(mode, user, form, formData, sys) {
  let name = "PAGE/beforeSubmit";
  if (form.scriptMap != null && form.scriptMap.hasOwnProperty(name)
    && form.scriptMap[name] != null && form.scriptMap[name] != "") {
    let scriptText = getScriptText(form.scriptMap[name], form.scriptTree.custom_functions);
    let fields = {};
    try {
      (new Function("mode", "user", "fields", "formData", "sysServices",
        scriptText)(mode, user, fields, formData, buildSysServices(null, sys)));
    } catch (err) {
      console.warn("form page beforeSubmit script error", err);
    }
  }
}

function runScript(customFunctions, scriptMap, name, mode, user, formFields, formData, argName, arg, info, orphanage, callback, sys) {
  try {
    if (
      scriptMap.hasOwnProperty(name) &&
      scriptMap[name] != null &&
      scriptMap[name] != ""
    ) {
      let scriptText = getScriptText(scriptMap[name], customFunctions);
      let fields = {};
      new Function("mode", "user", "fields", "formData", "sysServices", argName, "info", "temp", scriptText)(
        mode,
        user,
        fields,
        formData,
        buildSysServices(callback, sys),
        arg,
        info,
        orphanage
      );
    }
  } catch (err) {
    console.warn(name + " script error", err);
  }
}

function runCustomFunction(scriptText, name, mode, user, formFields, formData, argName, arg, info, orphanage, callback, sys) {
  try {
    let fields = {}
    new Function("mode", "user", "fields", "formData", "sysServices", argName, "info", "temp", scriptText)(
      mode,
      user,
      fields,
      formData,
      buildSysServices(callback, sys),
      arg,
      info,
      orphanage
    );
  } catch (err) {
    console.warn(name + " script error", err);
  }
}

function runValidate(scriptText, mode, user, formFields, formData, orphanage, sys) {
  return new Promise((resolve, reject) => {
    try {
      let fields = {}
      let result = new Function("mode", "user", "fields", "formData", "sysServices", "temp", scriptText)(
        mode,
        user,
        fields,
        formData,
        buildSysServices(null, sys),
        orphanage
      );
      if (result != null) {
        if (result.valid == true) {
          resolve(true);
        } else {
          reject(result.message);
        }
      } else {
        resolve(true);
      }
    } catch (err) {
      console.warn(name + " script error", err);
      reject(false);
    }
  });
}

function buildSysServices(callback, sys) {
  return {
  }
}

export default {
  runOnLoad: runOnLoad,
  runBeforeValidate: runBeforeValidate,
  runPageValidate: runPageValidate,
  runBeforeSubmit: runBeforeSubmit,
  runScript: runScript,
  runCustomFunction: runCustomFunction,
  runValidate: runValidate,
}
