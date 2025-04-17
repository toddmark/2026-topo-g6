import { getString } from "@/utils/index";

export const validateToUrl = ({ rule, value, callback, vm }) => {
  const toUrl = getString(value);
  const fromUrl = getString(vm.form.fromUrl);

  if (toUrl && fromUrl && toUrl === fromUrl) {
    callback(new Error("接收地址和目的地址不能相同!"));
  }

  callback();
};
