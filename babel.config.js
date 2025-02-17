module.exports = {
  presets: [
    ['@vue/cli-plugin-babel/preset', {
      "corejs": 3,
    }]
  ],
  'env': {
    'development': {
      'plugins': ['dynamic-import-node']
    }
  }
}
