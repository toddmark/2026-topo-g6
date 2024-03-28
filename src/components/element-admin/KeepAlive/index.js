/**
 * this component is based on the keep-alive component of vue.
 * url of original codes: https://github.com/vuejs/vue/blob/v2.6.14/src/core/components/keep-alive.js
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

  methods: {
    cacheVNode() {
      const { cache, keys, vnodeToCache, keyToCache } = this
      if (vnodeToCache) {
        const { tag, componentInstance, componentOptions } = vnodeToCache
        cache[keyToCache] = {
          name: getComponentName(componentOptions),
          tag,
          componentInstance,
        }
        keys.push(keyToCache)
        // prune oldest entry
        if (this.max && keys.length > parseInt(this.max)) {
          pruneCacheEntry(cache, keys[0], keys, this._vnode)
        }
        this.vnodeToCache = null
      }
    }
  },

  created () {
    this.cache = Object.create(null)
    this.keys = []
    console.log('keep-live-development')
  },

  destroyed () {
    for (const key in this.cache) {
      pruneCacheEntry(this.cache, key, this.keys)
    }
  },

  mounted () {
    this.cacheVNode()
    this.$watch('include', val => {
      pruneCache(this, name => matches(val, name))
    })
    this.$watch('exclude', val => {
      pruneCache(this, name => !matches(val, name))
    })
  },

  updated () {
    this.cacheVNode()
  },

  render () {
    const slot = this.$slots.default
    const vnode = getFirstComponentChild(slot)

    const componentOptions = vnode && vnode.componentOptions
    if (componentOptions) {

      //网上抄的修复代码 https://blog.csdn.net/web22050702/article/details/127606329
      let p = null;
      for (const key in this.cache){
        const entry = this.cache[key]
        if (entry && vnode && entry.tag && entry.tag !== vnode.tag ) {
          //如果当前的缓存对象不为空 并且 缓存与当前加载不一样
          entry.componentInstance.$vnode.parent.componentOptions.children = []
          entry.componentInstance.$vnode.parent.elm = null
        }
      }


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
        if (vnode.tag === cache[key].tag) {
          vnode.componentInstance = cache[key].componentInstance
          // make current key freshest
          remove(keys, key)
          keys.push(key)
        } else {
          // reload
          cache[key].componentInstance.$destroy();
          // delay setting the cache until update
          this.vnodeToCache = vnode
          this.keyToCache = key
        }
      } else {
        // delay setting the cache until update
        this.vnodeToCache = vnode
        this.keyToCache = key
      }

      vnode.data.keepAlive = true
    }
    return vnode || (slot && slot[0])
  }
}
