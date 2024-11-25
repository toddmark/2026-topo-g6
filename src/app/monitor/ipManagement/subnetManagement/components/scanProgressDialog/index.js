import { getObject, getArray, tryParse } from "@/utils/index";
import { scanning, succeed, failed, progressValue2Label } from "./utils/config";

export default {
  name: "ScanDialog",
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    topics: {
      type: String,
      default: "",
    },
  },
  data() {
    return {
      status: scanning,
      percentage: 0,
    };
  },
  computed: {
    title() {
      return progressValue2Label[this.status];
    },
  },
  methods: {
    close() {
      this.$emit("close");
    },
    updateProgress() {
      this.$emit("updateProgress");
    },
    handleBeeping(message) {
      console.log(message);
      message = getObject(message);
      const messageList = getArray(message[this.topics]);
      const data = tryParse(messageList[0], null);

      if (!data) {
        this.status = failed;
        return;
      }

      this.status = data.status || this.status;
      this.percentage = data.progress;
      if(this.percentage>0 || this.status === succeed) {
        this.updateProgress();
      }
      if (this.status === succeed) {
        window.setTimeout(() => {
          this.close();
        }, 1000);
      }
    },
  },
};
