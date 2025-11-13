import { EMPTY, ACCESS, NON_ACCESS } from "./constant";

export const getValue2Label = () => {
  return {
    [EMPTY]: "",
    [ACCESS]: "准 入",
    [NON_ACCESS]: "非准入",
  };
};
