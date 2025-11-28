import { getObject, getArray } from "@/utils/index";
import { levelOrderTraversal } from "@/utils/tree";

export default {
  name: "DetectDialog",
  props: {
    // 是否支持自动播放音频
    showAudioContent: {
      type: Boolean,
      default: false,
    },
    // 是否支持操作系统通知
    showNoticeContent: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {};
  },
  computed: {
    ifHasKnowledgeMenu() {
      const menus = getObject(this.$store.state.menus);
      const data = getArray(menus.data);
      let ifHasKnowledgeMenu = false;

      levelOrderTraversal({
        root: data,
        cb: ({ node }) => {
          ifHasKnowledgeMenu = node.name === "knowledge";
          return ifHasKnowledgeMenu;
        },
      });

      return ifHasKnowledgeMenu;
    },
  },
  methods: {
    close() {
      this.$emit("close");
    },
    toKbAudioPage() {
      this.close();
      // start macro task to waiting for first layout
      this.$toPage({
        name: "kbSearchDetail",
        params: {
          id: 1,
        },
      });
    },
    toKbNoticePage() {
      this.close();
      // start macro task to waiting for first layout
      this.$toPage({
        name: "kbSearchDetail",
        params: {
          id: 1,
        },
      });
    },
  },
};
