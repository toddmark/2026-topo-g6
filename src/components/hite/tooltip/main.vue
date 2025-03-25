<template>
  <el-tooltip
    :openDelay="openDelay"
    :disabled="tooltipHide"
    :manual="manual"
    :effect="effect"
    :arrowOffset="arrowOffset"
    :popperClass="popperClass"
    :content="getContent({ content })"
    :transition="transition"
    :enterable="enterable"
    :hideAfter="hideAfter"
    :tabindex="tabindex"
    :placement="placement"
    :offset="offset"
    :value="value"
    :visibleArrow="visibleArrow"
    :popperOptions="popperOptions"
  >
    <template v-slot:default>
      <slot></slot>
    </template>
    <template v-slot:content>
      <slot name="content"></slot>
    </template>
  </el-tooltip>
</template>

<script>
  export default {
    name: 'HiteTooltip',
    props: {
      openDelay: {
        type: Number,
        default: 100
      },
      disabled: Boolean,
      manual: Boolean,
      effect: {
        type: String,
        default: 'dark'
      },
      arrowOffset: {
        type: Number,
        default: 0
      },
      popperClass: String,
      content: [String, Number],
      transition: {
        type: String,
        default: 'el-fade-in-linear'
      },
      enterable: {
        type: Boolean,
        default: true
      },
      hideAfter: {
        type: Number,
        default: 0
      },
      tabindex: {
        type: Number,
        default: 0
      },
      placement: {
        type: String,
        default: 'bottom'
      },
      offset: {
        default: 0
      },
      value: Boolean,
      visibleArrow: {
        type: Boolean,
        default: true,
      },
      popperOptions: {
        type: Object
      },
      type: {
        type: String,
        default: null
      }
    },
    data() {
      return {
        tooltipHide: this.disabled,
        wrappedElement: null
      }
    },
    mounted() {
      this.$nextTick(() => {
        this.wrappedElement = this.$slots.default?.[0]?.elm;
        if(this.wrappedElement) {
          this.wrappedElement.addEventListener('mouseover', this.tooltipMouseEnter )
        }
      })
    },
    methods: {
      tooltipMouseEnter(e) {
        if (this.__isEmptyStrOrNull(this.content)) {
          this.tooltipHide = true
          return false;
        }
        let wrappedElement = null
        let tooltipChildNode = e.currentTarget.classList.contains('el-tooltip') ? e.currentTarget: e.currentTarget.querySelector('.el-tooltip');
        if(tooltipChildNode && this.type == 'table-header') {
          const parentNode = tooltipChildNode.parentNode
          if(parentNode.classList.contains('cell')) {
            wrappedElement = parentNode
          }
        } else {
          wrappedElement = tooltipChildNode
        }
        if(!wrappedElement || wrappedElement.childNodes.length == 0) {
          this.tooltipHide = true
          return
        }
        let rangeWidth = 0
        if(this.type == 'table-header') {
          rangeWidth = tooltipChildNode.getBoundingClientRect().width
        } else {
          const range = document.createRange();
          range.setStart(wrappedElement, 0);
          range.setEnd(wrappedElement, wrappedElement.childNodes.length);
          rangeWidth = range.getBoundingClientRect().width;
        }
        const padding = (parseInt(this.getStyle(wrappedElement, 'paddingLeft'), 10) || 0) +
        (parseInt(this.getStyle(wrappedElement, 'paddingRight'), 10) || 0);
        if ((rangeWidth + padding) > wrappedElement.getBoundingClientRect().width || wrappedElement.scrollWidth > wrappedElement.offsetWidth) {
          if(!this.disabled) {
            this.tooltipHide = false
          } else {
            this.tooltipHide = true
          }
        } else {
          this.tooltipHide = true
        }
      },
      getStyle(element, styleName) {
        if (!element || !styleName) return null;
        styleName = this.camelCase(styleName);
        if (styleName === 'float') {
          styleName = 'cssFloat';
        }
        try {
          var computed = document.defaultView.getComputedStyle(element, '');
          return element.style[styleName] || computed ? computed[styleName] : null;
        } catch (e) {
          return element.style[styleName];
        }
      },
      getContent({ content }) {
        if (this.__isEmptyStrOrNull(content)) {
          return "";
        } else {
          return content + "";
        }
      },
      camelCase(name) {
        const SPECIAL_CHARS_REGEXP = /([\:\-\_]+(.))/g;
        const MOZ_HACK_REGEXP = /^moz([A-Z])/;
        return name.replace(SPECIAL_CHARS_REGEXP, function(_, separator, letter, offset) {
          return offset ? letter.toUpperCase() : letter;
        }).replace(MOZ_HACK_REGEXP, 'Moz$1');
      }
    },
    beforeDestroy() {
      if(this.wrappedElement) {
        this.wrappedElement.removeEventListener('mouseover', this.tooltipMouseEnter)
      }
    }
  };
</script>
