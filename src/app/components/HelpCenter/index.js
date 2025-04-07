import { getString } from "@/utils/index";
import DebounceUtil from "@/utils/lodash/debounceUtil";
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
      isSearched: false, // 标记是否进行过搜索，一旦搜索过，就一直是true
      debounceUtil: new DebounceUtil(),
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
    this.debounceUtil.add(this.search, 200);

    this.queryCategory().then(() => {
      // 默认选中第一项
      this.selectedCategory = this.categoryList[0].value;

      // 首次加载自动搜索
      if (this.searchOnFirstTime) {
        this.debounceUtil.call(this.search);
      }
    });
  },
  mounted() {
    this.$refs.wordInput.focus();
  },
  activated() {
    this.$refs.wordInput.focus();
  },
  beforeDestroy() {
    this.debounceUtil.removeAll();
    this.debounceUtil = null;
  },
  methods: {
    async queryCategory() {
      const { categoryList } = await queryCategory();

      this.categoryList = categoryList;
    },
    search() {
      this.searchKnowledge({ selectedCategory: this.selectedCategory });
    },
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
      this.isSearched = true;

      targetCategory.list = list;
      this.categoryList.splice(targetCategoryIndex, 1, { ...targetCategory });
    },
    handleTabClick() {
      this.searchKnowledge({ selectedCategory: this.selectedCategory });
    },
  },
};
