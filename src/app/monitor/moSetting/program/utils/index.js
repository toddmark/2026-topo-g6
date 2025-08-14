import { getString } from "@/utils/index";

// 判断脚本中是否包含变量，变量为${xxx}格式
export const isScriptHasVariable = (args = {}) => {
  const script = getString(args.script);
  if (!script) return false;

  const reg = /\$\{[^\}]*\}/g;
  return reg.test(script);
};
