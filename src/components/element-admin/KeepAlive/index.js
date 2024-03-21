/**
 * this component is based on the keep-alive component of vue.
 * url of original codes: https://github.com/vuejs/vue/blob/e90cc60c4718a69e2c919275a999b7370141f3bf/src/core/components/keep-alive.js
 */
/* @flow */
import {
  remove,
  getFirstComponentChild,
  getComponentName,
  matches,
  pruneCache,
  pruneCacheEntry,
  patternTypes,
} from "./util";

export default {
  name: 'keep-alive-development',
  abstract: true,

  props: {
    include: patternTypes,
    exclude: patternTypes,
    max: [String, Number]
  },

  created() {
    this.cache = Object.create(null)
    this.keys = []
    console.log('keep-live-development')
  },

  beforeDestroy() {
    for (const key in this.cache) {
      pruneCacheEntry(this.cache, key, this.keys)
    }
  },

  mounted() {
    this.$watch('include', val => {
      pruneCache(this, name => matches(val, name))
    })
    this.$watch('exclude', val => {
      pruneCache(this, name => !matches(val, name))
    })
  },

  render() {
    const slot = this.$slots.default
    const vnode = getFirstComponentChild(slot)
    const componentOptions = vnode && vnode.componentOptions
    if (componentOptions) {
      // check pattern
      const name = getComponentName(componentOptions)
      const { include, exclude } = this
      if (
        // not included
        (include && (!name || !matches(include, name))) ||
        // excluded
        (exclude && name && matches(exclude, name))
      ) {
        return vnode
      }

      const { cache, keys } = this
      let key = vnode.key == null
        // same constructor may get registered as different local components
        // so cid alone is not enough (#3269)
        ? componentOptions.Ctor.cid + (componentOptions.tag ? `::${componentOptions.tag}` : '')
        : vnode.key

      const prefix = "/redirect";
      if(key.startsWith(prefix)){
        key = key.substring(prefix.length);
      }

      if (cache[key]) {
        // same tag, use cache
        if (vnode.tag === cache[key].tag) {
          vnode.componentInstance = cache[key].componentInstance;
        } else {
          // reload
          cache[key].componentInstance.$destroy();
          cache[key] = vnode;
        }

        // make current key freshest
        remove(keys, key)
        keys.push(key)
      } else {
        cache[key] = vnode
        keys.push(key)
        // prune oldest entry
        if (this.max && keys.length > parseInt(this.max)) {
          pruneCacheEntry(cache, keys[0], keys, this._vnode)
        }
      }

      vnode.data.keepAlive = true
    }
    return vnode || (slot && slot[0])
  }
}
