'use strict'

module.exports = {
  //You can set the vue-loader configuration by yourself.
  configureWebpack: config => {
    config.module.rules.filter(rule => {
      return rule.test.toString().indexOf('scss') !== -1
    })
      .forEach(rule => {
        rule.oneOf.forEach(oneOfRule => {
          oneOfRule.use.splice(oneOfRule.use.indexOf(require.resolve('sass-loader')), 0, {
            loader: require.resolve('css-unicode-loader')
          })
        })
      })
  }
}
