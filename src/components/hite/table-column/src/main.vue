<template>
  <el-table-column
    :type="type"
    :label="label"
    :className="className"
    :labelClassName="labelClassName"
    :property="property"
    :prop="prop"
    :width="width"
    :minWidth="minWidth"
    :renderHeader="renderHeader"
    :sortable="sortable"
    :sortMethod="sortMethod"
    :sortBy="sortBy"
    :resizable="resizable"
    :columnKey="columnKey"
    :align="align"
    :headerAlign="headerAlign"
    :showTooltipWhenOverflow="showTooltipWhenOverflow"
    :showOverflowTooltip="showOverflowTooltip"
    :fixed="fixed"
    :formatter="formatter"
    :selectable="selectable"
    :reserveSelection="reserveSelection"
    :filterMethod="filterMethod"
    :filteredValue="filteredValue"
    :filters="filters"
    :filterPlacement="filterPlacement"
    :filterMultiple="filterMultiple"
    :index="index"
    :sortOrders="sortOrders"
    v-bind="$attrs"
  >
    <template slot="header" slot-scope="slotProps">
      <slot name="header" v-bind="{...slotProps}"></slot>
    </template>
    <template slot="default" slot-scope="slotProps">
      <slot name="default" v-bind="{...slotProps}"></slot>
    </template>
  </el-table-column>
</template>

<script>
  export default {
    name: 'HiteTableColumn',
    props: {
      type: {
        type: String,
        default: 'default'
      },
      label: String,
      className: String,
      labelClassName: String,
      property: String,
      prop: String,
      width: {},
      minWidth: {},
      renderHeader: Function,
      sortable: {
        type: [Boolean, String],
        default: false
      },
      sortMethod: Function,
      sortBy: [String, Function, Array],
      resizable: {
        type: Boolean,
        default: true
      },
      columnKey: String,
      align: String,
      headerAlign: String,
      showTooltipWhenOverflow: Boolean,
      showOverflowTooltip: Boolean,
      fixed: [Boolean, String],
      formatter: Function,
      selectable: Function,
      reserveSelection: Boolean,
      filterMethod: Function,
      filteredValue: Array,
      filters: Array,
      filterPlacement: String,
      filterMultiple: {
        type: Boolean,
        default: true
      },
      index: [Number, Function],
      sortOrders: {
        type: Array,
        default() {
          return ['ascending', 'descending', null];
        },
        validator(val) {
          return val.every(order => ['ascending', 'descending', null].indexOf(order) > -1);
        }
      }
    },
  };
</script>