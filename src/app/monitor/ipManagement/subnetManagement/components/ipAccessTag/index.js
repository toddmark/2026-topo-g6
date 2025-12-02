import { getString } from "@/utils/index";
import { getValue2Label } from "./utils/config";

export default {
  name: "ipAccessTag",
  props: {
    data: {
      type: Object,
      default: () => ({}),
    },
  },
  data() {
    return {
      value2Label: getValue2Label(),
    };
  },
  computed: {
    text() {
      const text = getString(this.value2Label[this.data.ipAccess]);
      const html = text.split("").map((item) => {
        return `<span>${item}</span>`;
      });
      return html.join("");
    },
  },
};
