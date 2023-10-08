import recordService from "@/api/discovery/recordService.js";
import resourceMeta from '@/app/components/meta/resource/index.vue';
import LeftRightTemplate from '@/components/template/left-right-template';

export default {
  props: {
  },
  components: {
    resourceMeta,
    LeftRightTemplate
  },
  computed: {
  },
  created() {
    this.load();
  },
  data() {
    return {
      record: {},
      cost: "",
      treeProps: { children: 'children', label: (data) => { return data.metaClass + " (" + data.count + ")" } },
      metaTree: null,
      current: null,
      tableConfig: {},
      page: [],
      messages: []
    };
  },
  methods: {
    load() {
      this.getRecord();
      this.getTree();
      this.getMessages()
    },
    getRecord() {
      recordService.get(this.$route.params.id).then(res => {
        if (res.status == 200) {
          this.record = res.data;
          if (this.record.status != "processing") {
            this.cost = this._formatDuration(this.record.startTime, this.record.endTime);
          }
        } else {
          this.$error("读取失败", res);
        }
      }).catch(err => {
        this.$error("读取失败", err);
      })
    },
    getTree() {
      recordService.tree(this.$route.params.id).then(res => {
        if (res.status == 200) {
          debugger;
          let tree = [res.data];
          this.metaTree = tree;
          this.current = this.metaTree[0];
          this.$nextTick(() => {
            this.$refs.tree.setCurrentKey(this.current.name);
          });
        } else {
          this.$error("查询失败", res);
        }
      }).catch(err => {
      })
    },
    getMessages() {
      recordService.getMessages(this.$route.params.id).then(res => {
        if (res.status == 200) {
          this.messages = res.data;
        } else {
          this.$error("查询失败", res);
        }
      }).catch(err => {
      })
    },
    goBack() {
      this.$toPage("discoveryRecord", true);
    },
    stop() {
    },
    format(v) {
      if (this.record.status == "processing") {
        return "进行中";
      } else if (this.record.status == "interrupted") {
        return "中断";
      } else if (this.record.status == "failed") {
        return "失败";
      } else if (this.record.status == "succeed") {
        return "成功";
      }
      return this.record.status;
    },
    refreshCost() {
      if (this.record.status == "processing") {
        this.cost = this._formatDuration(this.record.startTime);
      }
    },
    metaChange() {

    },
    loadPage() {

    }
  },
  computed: {

  }
};