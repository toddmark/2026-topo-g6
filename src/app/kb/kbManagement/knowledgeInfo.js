
import kbTypeService from '@/api/kb/kbSetting/kbType/kbTypeService';
import kbKnowledgeService from "@/api/kb/kbKnowledge/kbKnowledgeService.js";
import kbLabelService from "@/api/kb/kbSetting/kbLabel/kbLabelService";
import imgSetting from '@/app/components/imgSetting'
import Tinymce from "@/components/element-admin/Tinymce";
import { getObject } from "@/utils/index";
import { uploadBase64Img, TEN_MB_BYTES } from "@/utils/upload";
import { debounce } from "lodash";

const parseParam = (value) => {
  return value != null && value >= 0 ? parseInt(value) : null
};

export default {
  name: 'knowledgeAdd',
  components: {
    imgSetting,
    Tinymce,
  },
  data() {
    return {
      // tinymce加载标识
      tinymceLoading: true,
      // “标签”选项
      tagOptions: [],
      // 表单数据
      form: {
        categoryId: null,
        id: null,
        label: "",
        flag: "1",
        tags: [],
        description: "",
        originalContent: "",
      },
      categoryLabel: "",
      // 表单规则
      rules: {
        label: [
          { required: true, message: '不能为空', trigger: 'blur' }
        ],
      },
      // 当前路由名称
      routeName: "",
      editBtnLoading: false,
    }
  },
  computed: {
    // 是否是新增模式
    ifAddMode() {
      return this.routeName.includes("Add");
    },
    // 是否是编辑模式
    ifEditMode() {
      return this.routeName.includes("Edit");
    },
    // 是否是详情只读模式
    ifDetailMode() {
      return this.routeName.includes("Detail");
    },
  },
  watch: {
    "form.label": {
      handler: debounce(function (val) {
        const { path } = this.$route;
        this.$updateVisitedView({
          path,
          subTitle: val,
        });
      }, 300),
      immediate: true,
    },
  },
  created() {
    this.init().then(() => {
      this.$nextTick(() => {
        this.ifEditMode && this.$watchPropsChange(['form', 'categoryLabel'] )
      })
    })
  },
  methods: {
    init() {
      return new Promise((resolve, reject) => {
        this.routeName = this.$route.name;
        this.form.categoryId = parseParam(this.$route.params.categoryId);
        this.form.id = parseParam(this.$route.params.id);
        const ps = []
        if (this.form.categoryId) {
          const p1 = this.getCategoryInfo(this.form.categoryId);
          ps.push(p1)
        }

        // 如果params中存在知识id，那么回显
        if (this.form.id) {
          const p2 = this.queryDetail(this.form.id);
          ps.push(p2)
        }

        // 查询标签选项
        const p3 = this.queryTags();
        ps.push(p3)
        Promise.allSettled(ps).then(resolve, reject)
      })
    },
    queryDetail(id) {
      return kbKnowledgeService.detail(id)
        .then((res) => {
          if (res.status === 200) {
            const data = getObject(res.data);
            // tags为string，逗号拼接tag name
            const tags = typeof data.tags === "string" && data.tags.length ? data.tags.split(",") : [];

            // 展示tag名称
            data.tags = tags;

            this.form = { ...this.form, ...data };
          } else {
            // this.$message.error(res.message);
            this.$errorTip(res.message)
          }
        });
    },
    // 查询分类
    getCategoryInfo(nodeId) {
      return new Promise((resolve, reject) => {
        kbTypeService.getInfo(nodeId).then(res => {
          if (res.status === 200) {
            const { label } = res.data;
            this.categoryLabel = label;
            resolve(res);
          } else {
            reject();
            // this.$message.error(res.message);
            this.$errorTip(res.message)
          }
        }).catch(reject);
      });
    },
    // 查询标签选项
    queryTags() {
      return kbLabelService.getTree()
        .then((res) => {
          if (res.status === 200) {
            this.tagOptions = res.data.map((tag) => {
              return {
                ...tag,
                value: tag.label
              }
            });
          } else {
            // this.$message.error(res.message);
            this.$errorTip(res.message)
          }
        })
    },
    // 返回
    goback() {
      if (this.unsave) {
        this.$hiteConfirm('有数据未保存，要返回吗?', '提示', {
          confirmButtonText: '继续',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          this.$backPage({ to: { name: "kbManagement" }, close: true });
        }).catch(() => {
          this.$message({
            type: 'info',
            message: '已取消操作'
          })
        })
      } else {
        this.$backPage({ to: { name: "kbManagement" }, close: true });
      }
    },
    // 跳转到编辑页
    goEdit() {
      this.$toPage({
        name: 'knowledgeEdit',
        params: {
          categoryId: this.form.categoryId,
          id: this.form.id
        }
      }, true)
    },
    // 跳转到添加页
    goAdd() {
      this.$toPage({
        name: 'knowledgeAdd',
        params: {
          categoryId: this.form.categoryId
        }
      });
    },
    // 保存
    save() {
      this.$refs.form.validate(async (valid) => {
        if (valid) {
          const { ifAddMode } = this;
          // 新增、编辑使用不同方法
          const request = ifAddMode ? kbKnowledgeService.add : kbKnowledgeService.edit;

          if (typeof this.form.originalContent === "string") {
            const { content, ifHasFail } = await uploadBase64Img({
              content: this.form.originalContent,
              limitBytes: TEN_MB_BYTES,
              category: "kb",
            });

            this.form.originalContent = content;

            if (ifHasFail) {
              return this.$message.warning(
                "存在上传失败的图片，图片大小应不超过10M，格式应为png或jpg，已标记为红色"
              );
            }
          }

          const form = { ...this.form };

          if (typeof form.originalContent === "string" && form.originalContent.length > 61000) {
            return this.$message.warning("内容过多，可以尝试将图片在工具栏中“插入-图片-上传”后重试");
          }

          form.tags = form.tags.join(",");

          let content = "";

          if (typeof form.originalContent === "string" && form.originalContent.length) {
            let divDom = document.createElement("div");
            divDom.innerHTML = form.originalContent;
            content = divDom.innerText.trim().replaceAll("\n", "");
            divDom = null;
          }

          form.content = content;

          this.editBtnLoading = true;

          request(form).then(res => {
            this.editBtnLoading = false;

            if (res.status === 200) {
              this.$message({
                message: '保存成功',
                type: 'success'
              });

              // 新增成功后，跳转至编辑页
              if (ifAddMode) {
                this.$toPage({
                  name: 'knowledgeEdit',
                  params: {
                    categoryId: this.form.categoryId,
                    id: res.data
                  }
                }, true)
              } else {
                // 编辑成功后重新请求当前页数据
                this.queryDetail(this.form.id).then(() => {
                  this.$nextTick(() => {
                    this.unsave = false
                  })
                });
              }
            } else {
              // this.$message.error(res.message);
              this.$errorTip(res.message)
            }
          })
          .catch((err) => {
            this.editBtnLoading = false;
          });
        } else {
          return false;
        }
      });
    },
  },
};
