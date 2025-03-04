import { debounce } from "lodash";
import { getString } from "@/utils/index";
import ManualCard from "./ManualCard/index.vue";
import { queryCategory, search } from "./utils/request";
import { ALL_KNOWLEDGE, getAllCategoryList } from "./utils/config";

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
    searchOnFirstTime: {
      type: Boolean,
      default: false,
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
      isSearchBtnLoading: false,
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
    this.queryCategory().then(() => {
      // 默认选中第一项
      this.selectedCategory = this.categoryList[0].value;

      // 首次加载自动搜索
      if (this.searchOnFirstTime) {
        this.search();
      }
    });
  },
  mounted() {
    this.$refs.wordInput.focus();
  },
  activated() {
    this.$refs.wordInput.focus();
  },
  methods: {
    async queryCategory() {
      const { categoryList } = await queryCategory();

      this.categoryList = categoryList;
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

      if (!targetCategory) return;

      if (word.length <= 1) {
        targetCategory.list = [];
        this.categoryList.splice(targetCategoryIndex, 1, { ...targetCategory });
        return;
      }

      // 全部知识，category传空字符串
      const categoryList =
        selectedCategory === ALL_KNOWLEDGE
          ? getAllCategoryList({ categoryList: this.categoryList })
          : [selectedCategory];

      this.isSearchBtnLoading = true;
      const { list } = await search({
        word,
        categoryList,
        size: targetCategory.size,
      });
      this.isSearchBtnLoading = false;

      targetCategory.list = list;
      this.categoryList.splice(targetCategoryIndex, 1, { ...targetCategory });
    },
    handleTabClick() {
      this.searchKnowledge({ selectedCategory: this.selectedCategory });
    },
  },
};
