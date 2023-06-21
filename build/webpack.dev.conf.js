'use strict'
const path = require('path')
const utils = require('./utils')
const webpack = require('webpack')
const config = require('../config')
const merge = require('webpack-merge')
const baseWebpackConfig = require('./webpack.base.conf')
const HtmlWebpackPlugin = require('html-webpack-plugin')
const FriendlyErrorsPlugin = require('friendly-errors-webpack-plugin')
const portfinder = require('portfinder')
const { version } = require("../package.json")

const fs = require("fs");
const systemPath = path.resolve(__dirname,'../config/system/' + process.env.config);

const express = require('express')
const app = express()

var apiRoutes = express.Router();
app.use('/server.json', apiRoutes)
app.use('/config.json', apiRoutes)

var createServerConfig = function (compilation) {
  var serverConfig = require('../config/server.' + process.env.server + '.json')
  return serverConfig;
}

var createConfig = function (compilation) {
  let systemConfig = {};
  walkPath("", systemConfig);
  return systemConfig;
}

var createHideMenuConfig = function (compilation) {
  var menuConfig = require('../config/data/hideSubMenus.json')
  return menuConfig;
}

var createMenuRowPermissionConfig = function (compilation) {
  var menuRowPermissionConfig = require('../config/data/menuRowPermission.json')
  return menuRowPermissionConfig;
}

function walkPath(configPath,  systemConfig) {
  let currentDirPath = path.join(systemPath, configPath);
  fs.readdirSync(currentDirPath).forEach(function (name) {
    let thisPath = path.join(configPath, name);
    let filePath = path.join(currentDirPath, name);
    let stat = fs.statSync(filePath);
    if (stat.isFile()) {
      let content = require(filePath);
      systemConfig[thisPath.replace(/\\/g, "-").replace(".json", "")] = content ;
    } else if (stat.isDirectory()) {
      walkPath(thisPath, systemConfig);
    }
  });
}

function resolve(dir) {
  return path.join(__dirname, '..', dir)
}

const HOST = process.env.HOST
const PORT = process.env.PORT
//  && Number(process.env.PORT)

const devWebpackConfig = merge(baseWebpackConfig, {
  mode: 'development',
  module: {
    rules: utils.styleLoaders({
      sourceMap: config.dev.cssSourceMap,
      usePostCSS: true
    })
  },
  devtool: 'module-eval-source-map',

  devServer: {
    before(app) {
      app.get('/server.json', (req, res) => {
        try{

          res.json(createServerConfig());
        }catch(ex){
          res.json(JSON.stringify(ex));
        }
      }, (err) => {
        console.log(err)
      });
      app.get('/config.json', (req, res) => {
        try{

          res.json(createConfig());
        }catch(ex){
          res.json(JSON.stringify(ex));
        }
      }, (err) => {
        console.log(err)
      });
      app.get('/hideSubMenus.json', (req, res) => {
        try{

          res.json(createHideMenuConfig());
        }catch(ex){
          res.json(JSON.stringify(ex));
        }
      }, (err) => {
        console.log(err)
      });
      app.get('/menuRowPermission.json', (req, res) => {
        try{
          res.json(createMenuRowPermissionConfig());
        }catch(ex){
          res.json(JSON.stringify(ex));
        }
      }, (err) => {
        console.log(err)
      });
    },
    clientLogLevel: 'warning',
    hot: true,
    compress: true,
    host: HOST || config.dev.host,
    port: PORT,
    open: config.dev.autoOpenBrowser,
    overlay: config.dev.errorOverlay
      ? { warnings: false, errors: true }
      : false,
    publicPath: config.dev.assetsPublicPath,
    proxy: config.dev.proxyTable,
    quiet: true, // necessary for FriendlyErrorsPlugin
    watchOptions: {
      poll: config.dev.poll
    },
    disableHostCheck: true//如果hostname不是配置内的，将中断访问。默认为false
  },
  plugins: [
    new webpack.DefinePlugin({
      'process.env': require('../config/local.env'),
      PRO_VERSION: JSON.stringify(version)
    }),
    new webpack.HotModuleReplacementPlugin(),
    new webpack.optimize.AggressiveSplittingPlugin({
      minSize: 800000,
      maxSize: 1200000
    }),
    new webpack.NamedModulesPlugin(),
    // https://github.com/ampedandwired/html-webpack-plugin
    new HtmlWebpackPlugin({
      filename: 'index.html',
      template: 'index.html',
      favicon: './favicon.ico',
      inject: true,
      templateParameters: {
        BASE_URL: config.dev.assetsPublicPath + config.dev.assetsSubDirectory,
      },
    }),
  ]
})

module.exports = new Promise((resolve, reject) => {
  portfinder.basePort = process.env.PORT
  //  || config.dev.port
  portfinder.getPort((err, port) => {
    if (err) {
      reject(err)
    } else {
      // publish the new Port, necessary for e2e tests
      process.env.PORT = port
      // add port to devServer config
      devWebpackConfig.devServer.port = port

      // Add FriendlyErrorsPlugin
      devWebpackConfig.plugins.push(
        new FriendlyErrorsPlugin({
          compilationSuccessInfo: {
            messages: [
              `Your application is running here: http://${
              devWebpackConfig.devServer.host
              }:${port}`
            ]
          },
          onErrors: config.dev.notifyOnErrors
            ? utils.createNotifierCallback()
            : undefined
        })
      )

      resolve(devWebpackConfig)
    }
  })
})
