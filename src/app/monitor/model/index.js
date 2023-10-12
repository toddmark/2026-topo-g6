export default {
  components: {
  },
  computed: {
  },
  data() {
    let list = this._getOptions("network_manufacturer");
    return {
      current: "Hirschmann",
      list: list,
      data: [{name:"a",label:"a",children: [{name:"x",label:"y"}]},{name:"b",label:"b"},{name:"c",label:"c"}],
      add:{
        data: {},
        visible: false
      }
    };
  },
  created() {
    this.load();
  },
  methods: {
    leftClick(val){
      this.current = val;
    },
    load(){
    },
    openAdd(type, manufacturer){
      this.add.type = type;
      this.add.manufacturer = manufacturer;
    }
  },
  watch: {
    current:{
      handler(val){
        this.load();
      },
      immediate: true
    }
  }
};