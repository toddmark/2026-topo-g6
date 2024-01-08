import kbKnowledgeService from "@/api/kb/kbKnowledge/kbKnowledgeService.js";
import { getObject } from "@/utils/index";

export default {
  name: 'knowledgeAdd',
  data() {
    return {
      label: "",
      originalContent: "",
      tags: "",
    };
  },
  created() {
    this.routeName = this.$route.name;
    const id = this.$route.params.id != null && this.$route.params.id >= 0 ? parseInt(this.$route.params.id) : null

    // 如果params中存在知识id，那么回显
    if (id) {
      this.queryDetail(id);
    }
  },
  methods: {
    queryDetail(id) {
      kbKnowledgeService.detail(id)
        .then((res) => {
          if (res.status === 200) {
            const data = getObject(res.data);
            const { label, originalContent } = data;
            // tags为string，逗号拼接tag name
            const tags = typeof data.tags === "string" && data.tags.length ? data.tags.split(",") : [];
            
            this.label = label;
            this.originalContent = originalContent || "";
            this.tags = tags;
          } else {
            // this.$message.error(res.message);
            this.$errorTip(res.message)
          }
        });
    },
    // 返回
    goback() {
      this.$toPage({
        name: 'knowledge'
      }, true)
    },
  },
};