import store from "@/store/index";
import utils from "@/utils/utils";
const { uuid } = utils;

export const getTree = () => {
  return [
    {
      id: -1,
      label: "类型",
      children: store.getters.dictionaryInfo["fru_type_enum"].options.map(
        (opt) => {
          const { label, value } = opt;
          return { label, value: +value, id: uuid() };
        }
      ),
    },
  ];
};
