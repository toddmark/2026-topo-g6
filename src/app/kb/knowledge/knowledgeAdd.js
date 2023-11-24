
import kbKnowledgeService from "@/api/kb/kbKnowledge/kbKnowledgeService.js";
import kbLabelService from "@/api/kb/kbSetting/kbLabel/kbLabelService";
import kbKnowledgeTree from '@/app/components/orgTree'
import imgSetting from '@/app/components/imgSetting'
import Tinymce from "@/components/element-admin/Tinymce";

export default {
  name: 'knowledgeAdd',
  components: {
    kbKnowledgeTree,
    imgSetting,
    Tinymce,
  },

  data() {
    return {
      // tinymce加载标识
      tinymceLoading: true,
      // “标记”选项
      flagOptions: [
        {
          label: "系统",
          value: "0"
        },
        {
          label: "自定义",
          value: "1"
        }
      ],
      // “标签”选项
      tagOptions: [],
      // 表单数据
      form: {
        categoryId: null,
        label: "",
        flag: "1",
        tags: [],
        updatedTime: "",
        description: "",
        content: "",
      },
      // 表单规则
      rules: {
        label: [
          { required: true, message: '请输入知识名称', trigger: 'blur' }
        ],
      },
      // 缓存编辑之前的数据，用于对比是否更改
      formBeforeEdit: null
    }
  },
  created() {
    this.form.categoryId = this.$route.params.categoryId != null && this.$route.params.categoryId >= 0 ? parseInt(this.$route.params.categoryId) : null
    // 查询标签选项
    this.queryTags();
  },
  mounted() {
    this.formBeforeEdit = JSON.stringify(this.form)
  },
  methods: {
    // 查询标签选项
    queryTags() {
      kbLabelService.getTree()
        .then((res) => {
          if (res.status === 200) {
            this.tagOptions = res.data.map((tag) => {
              return {
                ...tag,
                value: tag.label
              }
            });
          } else {
            this.$message.error(res.message);
          }
        })
    },
    // 返回
    goback() {
      if (JSON.stringify(this.form) !== this.formBeforeEdit) {
        this.$confirm('有数据未保存，要返回吗?', '提示', {
          confirmButtonText: '继续',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          this.$toPage({
            name: 'knowledge'
          }, true)
        }).catch(() => {
          this.$message({
            type: 'info',
            message: '已取消操作'
          })
        })
      } else {
        this.$toPage({
          name: 'knowledge'
        }, true)
      }
    },
    // 保存
    save() {
      this.$refs.form.validate(async (valid) => {
        if (valid) {
          kbKnowledgeService.add(this.form).then(res => {
            if (res.status === 200) {
              this.$message({
                message: '保存成功',
                type: 'success'
              });
              this.$toPage({
                name: 'knowledgeEdit',
                params: {
                  id: res.data
                }
              }, true)
            } else {
              this.$message.error(res.message);
            }
          })
        } else {
          return false;
        }
      });
    },
  },
};