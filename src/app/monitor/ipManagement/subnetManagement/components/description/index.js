import { getList } from "./utils/config";

export default {
  name: "Description",
  data() {
    return {
      list: getList(),
    };
  },
};
