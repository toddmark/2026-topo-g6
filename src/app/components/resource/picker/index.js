import formService from "@/api/form/formService";
import formDataService from "@/api/form/formDataService.js";
import resourceService from "@/api/cmdb/resourceService";
import formBody from "@/app/form/running/body.vue";
import formList from "../list/index.vue";
import { getObject, isObject } from "@/utils/index";

export default {
  components: { formBody,formList },
  model: {
    prop: ["value"],
    event: ["change"],
  },
  props: {
    value: {},
    meta: {
      type: String,
      require: true
    },
    ignore: {
      require: false,
      default: "Subnet,device"
    },
    filters: {
      required: false,
    },
    multiple: {
      type: Boolean,
      require: false,
      default: false
    },
    showPara: {
      type: Boolean,
      require: false,
      default: false
    },
    recheck: {
      type: Boolean,
      default: false
    },
    readonly: {
      type: Boolean,
      default: false
    },
    detailPage: {
      type: String,
      default: "resource"
    },
    composeData: {
      type: Function,
    },
    showAdd: {
      type: Boolean,
      default: false
    }
  },

  data() {
    let data = {};
    if (this.multiple) {
      data = [];
    }
    return {
      mode: { type: "view" },
      data: data,
      ids: {},
      para: false,
      formName: "",
      form: null,
      select: {
        visible: false,
        config: {},
        page: [],
        item: null
      },
      detail: {
        data: {},
        visible: false,
      },
      add: {
        data: { metaClass : "" },
        visible: false,
      },
      first: false,
    };
  },
  created() {
    let meta = this.meta;
    if (meta == null || meta == "") {
      meta = "Resource";
    }
    this.add.data.metaClass = meta;
    let formName = this.__getMetaForm(meta, "RESOURCE", "config");
    if (formName == null || formName == "") {
      return;
    }
    this.formName = formName;
    formService.get(this.formName).then(res => {
      if (res.status == 200) {
        this.form = res.data;
        this.initObjectValue(this.add.data, this.form.elements)
        this.select.config = this.__parseTableConfig(this.form.tableConfig, {});
        if (this.multiple) {
          this.select.config.selectMode = "multi";
        } else {
          this.select.config.selectMode = "single";
        }
      } else {
        this.$error("加载表单失败", res);
      }
    }).catch(err => {
      this.$error("加载表单失败", err);
    });
    if (this.value != null) {
      this.getResource(this.value, true);
    }
  },
  watch: {
    value: {
      handler(val) {
        let ids = {};
        if ((!this.multiple && val != null) || (this.multiple && val != null && val.length > 0)) {
          if (this.multiple) {
            if (val != null && val.length > 0) {
              for (let id of val) {
                ids[id] = { id: id };
              }
            }
          } else {
            ids[val] = { id: val };
          }
          this.ids = ids;
          this.getResource(val);
        } else {
          this.ids = ids;
          if (this.multiple) {
            this.data = [];
          } else {
            this.data = {};
          }
        }
        if (val == -1) {
          if (this.showPara == true) {
            this.para = true;
          }
        }
      },
      deep: true
    },
    data: {
      handler(val) {
        if (this.multiple) {
          let res = [];
          if (val != null) {
            for (let item of val) {
              res.push(item.id);
            }
          }
          if (!this.first) {
            if(!this.isSame(this.value)) {
              this.$emit("change", res, val);
              this.$parent.$emit('el.form.change')
            }
          } else {
            this.first = false
          }
        } else {
          if (!this.first) {
            let id = val == null? null:val.id;

            if (typeof id === "undefined") {
              id = null;
            }

            if(!this.isSame(this.value)) {
              this.$emit("change", id, val);
              this.$parent.$emit('el.form.change')
            }
          } else {
            this.first = false
          }
        }
      },
      deep: true
    },
    para: {
      handler(val) {
        if (this.multiple == false) {
          if (val) {
            this.data = { id: -1, label: "${资源}" };
          } else {
            this.data = {};
          }
        } else {
          this.data.splice(0, this.data.length);
          if (val) {
            this.data.push({ id: -1, label: "${资源}" });
            console.log(this.data);
          }
        }
      }
    }
  },
  methods: {
    getResource(val, first) {
      if (val == null) {
        return;
      }
      if (this.isSame(val)) {
        return;
      }
      let dataChange = false
      if (this.multiple) {
        if (val != null && val.length > 0) {
          dataChange = true;
          for (let id of val) {
            if (id == -1) {
              this.ids[-1] = { id: -1, label: "${资源}" };
              break;
            }
          }
          let config = { "pageNum": 1, "pageSize": val.length, "filters": [{ column: "id", comparison: "IN", params: val }] };
          formDataService.page(this.formName, config).then(res => {
            if (res.status == 200) {
              for (let row of res.data.rows) {
                this.ids[row.id] = row;
              }
              let data = Object.values(this.ids);
              for (let o of data) {
                if (o.label == null) {
                  // 资源限定角色，不展示已删除
                  if (!this.$isResourceRole()) {
                    o.label = "已删除";
                  }
                  o.__deleted = true;
                }
              }
              this.data = data;
            } else {
              this.data = [];
              this.$error("读取资源失败", res);
            }
          }).catch(err => {
            this.$error("读取资源失败", err);
          });
        }
      } else {
        if (val != -1) {
          dataChange = true

          formDataService.get(this.formName, val).then(res => {
            if (this.recheck == true) {
              if (!res.data.metaClass) {
                const newData = { id: val, label: "", __deleted: true };
                // 资源限定角色，不展示已删除
                if (!this.$isResourceRole()) {
                  newData.label = "已删除";
                }
                return this.data = newData;
              }
              let formName = this.__getMetaForm(res.data.metaClass, "RESOURCE", "config");
              if (this.formName == formName) {
                this.setData(res, val)
              } else {
                formDataService.get(formName, val).then(rres => {
                  if (rres.status == 200) {
                    this.setData(rres, val);
                  } else {
                    this.setData(res, val);
                  }
                }).catch(ex => {
                  this.setData(res, val);
                })
              }
            } else {
              this.setData(res, val);
            }

          }).catch(err => {
            this.$error("读取资源失败", err);
          });
        }
      }
      if (this.value == -1) {
        dataChange = true
        if (this.showPara == true) {
          this.para = true;
        }
      }
      if (dataChange == true && first) {
        this.first = true
      }
    },
    setData(res, id) {
      const data = getObject(res.data);
      const ifLabelEmpty = data.label == null;

      if (res.status == 200 && !ifLabelEmpty) {
        this.data = res.data;
      } else if (res.status == 404 || ifLabelEmpty) {
        const { composeData } = this;
        let data = null;
        if (typeof composeData === "function") {
          const resultData = composeData({ data: res.data });

          if (isObject(resultData)) {
            data = resultData;
          }
        }

        if (data && data.label) {
          this.data = { id: id, deletedTip: "该资源已删除", __deleted: true, ...data };
        } else {
          const newData = { id: id, label: "", __deleted: true };
          // 资源限定角色，不展示已删除
          if (!this.$isResourceRole()) {
            newData.label = "已删除";
          }
          this.data = newData;
        }
      } else {
        this.data = {};
        this.$error("读取资源失败", res);
      }
      this.$emit("load", this.data);
    },
    isSame(val) {
      if (this.multiple) {
        if (val != null && val.length > 0 && this.data != null) {
          let oldVal = [...val];
          let temp = [];
          for (let item of this.data) {
            temp.push(item.id);
          }
          if (JSON.stringify(oldVal.sort()) == JSON.stringify(temp.sort())) {
            return true;
          }
        } else if((val == null || val.length == 0) && (this.data == null || this.data.length == 0)) {
          return true
        }
      } else {
        return val == this.data.id
      }
      return false;
    },
    toDetail(item) {
      // 如果已删除，则不跳转
      if (!this.validate(item)) {
        return false;
      }

      // NMS2-4157
      resourceService.topoPeek([{ resourceId: item.id }]).then(res => {
        if (res?.data.length > 0) {
          if (item.__deleted == true) {
            if (item.deletedTip) {
              this.$message.warning(item.deletedTip);
            }
          } else if (this.detailPage == 'performance') {
            this.$toPage({ name: "performanceDetail", params: { meta: item.metaClass, template: 'resource', id: item.id } });
          } else {
            this.$toPage({ name: "resourceView", params: { meta: item.metaClass, id: item.id } });
          }
        } else {
          this.$errorTip("资源已删除");
        }
      })
    },
    openDetail(item, event) {
      if (!item.__deleted) {
        this.detail.data = item;
        this.detail.visible = true;
      }
    },
    closeDetail() {
      this.detail.data = {};
      this.detail.visible = false;
    },
    openAddDialog() {
      this.add.visible = true;
    },
    closeAddDialog() {
      const meta = this.add.data.metaClass;
      this.add.data = {};
      this.add.data.metaClass = meta;
      this.add.visible = false;
    },
    confirmAdd() {
      this.$refs.addform.$validate().then(re => {
        formDataService.save(this.formName, this.add.data).then(res => {
          if (res.status == 200) {
            this.$success("保存成功");
            const item = res.data
            this.$refs.addform.$afterSave(item.id);
            if (this.multiple) {
              this.data.push(JSON.parse(JSON.stringify(item)));
              this.$emit("confirm", this.data.id, this.data);
            } else {
              if (this.recheck) {
                let id = item.id
                let formName = this.__getMetaForm(item.metaClass, "RESOURCE", "config");
                formDataService.get(formName, id).then(res => {
                  this.setData(res, id);
                  this.$emit("load", this.data)
                  this.$emit("confirm", this.data.id, this.data);
                }).catch(err => { })
              } else {
                this.data = JSON.parse(JSON.stringify(item));
                this.$emit("load", this.data);
                this.$emit("confirm", this.data.id, this.data);
              }
            }
            this.add.visible = false
            this.$emit('resouce-add', res.data)
          }else if(res.status === 2001) {
            // do nothing
          }else{
            this.$errorTip("保存失败:" +res.message);
          }
        }).catch(err => {
          this.$errorTip("保存失败：" + err);
          console.log(err);
        })
      }).catch(err => {
        if(typeof err === 'object' && err.noticeMode && err.noticeMode === 'form') {
          this.$errorTip("保存失败：" + err.message);
        }
        console.log(err);
      })
    },
    deleteData(data) {
      if (this.multiple) {
        const index = this.data.findIndex(d => d.id === data.id)
        if (index >= 0) {
          this.data.splice(index, 1)
        }
      } else {
        this.data = {};
      }
    },
    openSelect() {
      if (this.para != true) {
        this.select.visible = true;
        this.select.config.pageNum = 1
      }
    },
    loadPage(config) {
      let model = JSON.parse(JSON.stringify(config));
      let filters = [];

      // console.log(this.value);
      if (this.value != null) {
        if (Array.isArray(this.value)) {
          if (this.value.length > 0) {
            filters.push(this.__newFilter({ column: "id", comparison: "N_I", params: this.value }));
          }
        } else {
          filters.push(this.__newFilter({ column: "id", comparison: "N_I", params: [this.value] }));
        }
      }

      if (this.ignore != null && this.ignore.length > 0) {
        filters.push(this.__newFilter({ column: "metaClass", comparison: "N_I", params: this.ignore }));
      }

      if (this.filters != null) {
        if (Array.isArray(this.filters)) {
          for (let f of this.filters) {
            f.condition = "AND";
            filters.push(f);
          }
        } else {
          filters.push(this.filters);
        }
      }
      if (filters.length > 0) {
        model.filters = this.__andFilters(model.filters, filters);
      }

      // http://192.168.7.24:8585/browse/NMS2-4488
      this.select.page = [];
      formDataService.page(this.formName, model, this.meta).then(res => {
        if (res.status == 200) {
          this.select.page = res.data.rows;
          this.select.config.total = res.data.total;
          this.select.item = null;
        } else {
          this.$error("读取失败", res.message);
        }
      })

    },
    selectChange(val) {
      this.select.item = val;
    },
    confirmSelect() {
      if (this.multiple) {
        this.select.item.forEach(im => {
          const index = this.data.findIndex(d => d.id === im.id)
          if (index < 0) {
            this.data.push(JSON.parse(JSON.stringify(im)));
          }
        })
        this.$emit("confirm", this.data.id, this.data);
      } else {
        if (this.recheck) {
          let id = this.select.item.id
          let formName = this.__getMetaForm(this.select.item.metaClass, "RESOURCE", "config");
          formDataService.get(formName, id).then(res => {
            this.setData(res, id);
            this.$emit("load", this.data)
            this.$emit("confirm", this.data.id, this.data);
          }).catch(err => { })
        } else {
          this.data = JSON.parse(JSON.stringify(this.select.item));
          this.$emit("load", this.data);
          this.$emit("confirm", this.data.id, this.data);
        }
      }
      this.closeSelect();
    },
    closeSelect() {
      this.select.item = null;
      this.select.page = [];
      this.select.visible = false;
    },
    validate(item) {
      // 判断是否没有删除 或 删除了但是有删除提示
      return item.__deleted != true || (item.__deleted && item.deletedTip);
    },
    initObjectValue(object, elements) {
      if(elements && elements.length > 0) {
        elements.forEach(ele => {
          if(ele.property != null && ele.property !== '' && ele.property != 'metaClass') {
            this.$set(object, ele.property, null)
          }
          if(ele.type === 'radio') {
            if(ele.parameters?.options?.length > 0) {
              ele.parameters.options.forEach(option => {
                this.$set(option, "disabled", !!option.disalbed)
              })
            }
          }
          this.initObjectValue(object, ele.children)
        })
      }
    }
  }
}
