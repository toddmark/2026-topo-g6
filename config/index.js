'use strict'
// Template version: 1.2.6
// see http://vuejs-templates.github.io/webpack for documentation.

const path = require('path')

module.exports = {
  dev: {
    // Paths
    assetsSubDirectory: 'static',
    assetsPublicPath: '/',
    proxyTable: {
      '/ops/ws/notify': {
        target: 'http://192.168.7.28:8082/ws/notify',
        ws: true,
        pathRewrite: {
          '^/ops/ws/notify': ''
        }
      },
      '/monitor/ws/tool': {
        target: 'http://192.168.7.28:8082/ws/tool',
        ws: true,
        pathRewrite: {
          '^/monitor/ws/tool': ''
        }
      },
      '/ops': {
        target: 'http://192.168.7.28:8082/',
        // target: 'http://10.1.20.111:8082/',
        // target: 'http://192.168.7.28:8082/',
        changeOrigin: true,
        pathRewrite: {
          '^/ops': ''
        }
      },
      '/sso': {
        target: 'http://192.168.7.28:8082/',
        // target: 'http://10.1.20.111:8082/',
        // target: 'http://192.168.7.28:8082/',
        changeOrigin: true,
        pathRewrite: {
          '^/sso': ''
        }
      },
      '/monitor': {
        target: 'http://192.168.7.28:8082/',
        // target: 'http://10.1.20.111:8082/',
        // target: 'http://192.168.7.28:8082/',
        changeOrigin: true,
        pathRewrite: {
          '^/monitor': ''
        }
      },
      '/cmdb': {
        target: 'http://192.168.7.28:8082/',
        // target: 'http://10.1.20.111:8082/',
        // target: 'http://192.168.7.28:8082/',
        changeOrigin: true,
        pathRewrite: {
          '^/cmdb': ''
        }
      },
      '/echo_ops/ws/notify': {
        target: 'http://127.0.0.1:8082/ws/notify',
        ws: true,
        pathRewrite: {
          '^/echo_ops/ws/notify': ''
        }
      },
      '/echo_monitor/ws/tool': {
        target: 'http://127.0.0.1:8082/ws/tool',
        ws: true,
        pathRewrite: {
          '^/echo_monitor/ws/tool': ''
        }
      },
      '/echo_ops': {
        target: 'http://127.0.0.1:8082/',
        changeOrigin: true,
        pathRewrite: {
          '^/echo_ops': ''
        }
      },
      '/echo_sso': {
        target: 'http://127.0.0.1:8082/',
        changeOrigin: true,
        pathRewrite: {
          '^/echo_sso': ''
        }
      },
      '/echo_monitor': {
        target: 'http://127.0.0.1:8082/',
        changeOrigin: true,
        pathRewrite: {
          '^/echo_monitor': ''
        }
      },
      '/echo_cmdb': {
        target: 'http://127.0.0.1:8082/',
        changeOrigin: true,
        pathRewrite: {
          '^/echo_cmdb': ''
        }
      }
    },

    // Various Dev Server settings

    // can be overwritten by process.env.HOST
    // if you want dev by ip, please set host: '0.0.0.0'
    host: 'localhost',
    port: process.env.PORT, // can be overwritten by process.env.PORT, if port is in use, a free one will be determined
    autoOpenBrowser: true,
    errorOverlay: true,
    notifyOnErrors: false,
    poll: false, // https://webpack.js.org/configuration/dev-server/#devserver-watchoptions-

    // Use Eslint Loader?
    // If true, your code will be linted during bundling and
    // linting errors and warnings will be shown in the console.
    useEslint: true,
    // If true, eslint errors and warnings will also be shown in the error overlay
    // in the browser.
    showEslintErrorsInOverlay: false,

    /**
     * Source Maps
     */

    // https://webpack.js.org/configuration/devtool/#development
    devtool: 'source-map',

    // CSS Sourcemaps off by default because relative paths are "buggy"
    // with this option, according to the CSS-Loader README
    // (https://github.com/webpack/css-loader#sourcemaps)
    // In our experience, they generally work as expected,
    // just be aware of this issue when enabling this option.
    cssSourceMap: false
  },

  build: {
    // Template for index.html
    index: path.resolve(__dirname, '../dist/index.html'),

    // Paths
    assetsRoot: path.resolve(__dirname, '../dist'),
    assetsSubDirectory: 'static',

    /**
     * You can set by youself according to actual condition
     * You will need to set this if you plan to deploy your site under a sub path,
     * for example GitHub pages. If you plan to deploy your site to https://foo.github.io/bar/,
     * then assetsPublicPath should be set to "/bar/".
     * In most cases please use '/' !!!
     */
    assetsPublicPath: './',

    /**
     * Source Maps
     */
    productionSourceMap: false,
    // https://webpack.js.org/configuration/devtool/#production
    devtool: '#source-map',

    // Gzip off by default as many popular static hosts such as
    // Surge or Netlify already gzip all static assets for you.
    // Before setting to `true`, make sure to:
    // npm install --save-dev compression-webpack-plugin
    productionGzip: false,
    productionGzipExtensions: ['js', 'css'],

    // Run the build command with an extra argument to
    // View the bundle analyzer report after build finishes:
    // `npm run build:prod --report`
    // Set to `true` or `false` to always turn it on or off
    bundleAnalyzerReport: process.env.npm_config_report || false,

    // `npm run build:prod --generate_report`
    generateAnalyzerReport: process.env.npm_config_generate_report || false
  }
}
