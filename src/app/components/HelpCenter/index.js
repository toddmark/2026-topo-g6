import { debounce } from "lodash";
import { getString } from "@/utils/index";
import ManualCard from "./ManualCard/index.vue";
import { queryCategory, search } from "./utils/request";

export default {
  components: {
    ManualCard,
  },
  props: {
    ifShowLoading: {
      type: Boolean,
      default: true,
    },
    keyword: {
      type: String,
      value: "",
    },
  },
  data() {
    return {
      loading: false,
      form: {
        word: "",
      },
      selectedCategory: null,
      categoryList: [],
    };
  },
  computed: {
    ifLoading() {
      return this.ifShowLoading && this.loading;
    },
  },
  watch: {
    keyword: {
      handler(newValue) {
        this.form.word = getString(newValue);
      },
      immediate: true,
    },
  },
  created() {
    this.queryCategory();
  },
  mounted() {
    this.$refs.wordInput.focus();
  },
  activated() {
    this.$refs.wordInput.focus();
  },
  methods: {
    async queryCategory() {
      const { categoryList } = await queryCategory({
        useCache: ({ categoryList }) => {
          this.categoryList = categoryList;

          // 用缓存时，判断有值，那么先选中第一项
          if (this.categoryList.length > 0) {
            this.selectedCategory = this.categoryList[0].value;
          }
        },
      });

      this.categoryList = categoryList;

      // 如果当前没有选中项
      if (this.category == null) {
        // 默认选中第一项
        this.selectedCategory = this.categoryList[0].value;
      }
    },
    search: debounce(async function () {
      this.searchKnowledge({ selectedCategory: this.selectedCategory });
    }, 300),
    async searchKnowledge({ selectedCategory }) {
      const word = getString(this.form.word).trim();
      const targetCategoryIndex = this.categoryList.findIndex(
        (item) => item.value === selectedCategory
      );
      const targetCategory = this.categoryList[targetCategoryIndex];

      if (word.length <= 1) {
        targetCategory.list = [];
        this.categoryList.splice(targetCategoryIndex, 1, { ...targetCategory });
        return;
      }

      const { list } = await search({ word, category: selectedCategory });

      targetCategory.list = list;
      this.categoryList.splice(targetCategoryIndex, 1, { ...targetCategory });
    },
    handleTabClick() {
      this.searchKnowledge({ selectedCategory: this.selectedCategory });
    },
  },
};
