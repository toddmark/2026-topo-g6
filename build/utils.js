'use strict'
const fs = require("fs");
const path = require('path')
const config = require('../config')
const MiniCssExtractPlugin = require('mini-css-extract-plugin')
const packageConfig = require('../package.json')

exports.assetsPath = function(_path) {
  const assetsSubDirectory =
    process.env.NODE_ENV === 'production'
      ? config.build.assetsSubDirectory
      : config.dev.assetsSubDirectory

  return path.posix.join(assetsSubDirectory, _path)
}

exports.cacheLoader = {
  loader: 'cache-loader'
}

exports.cssLoaders = function(options) {
  options = options || {}

  const cssLoader = {
    loader: 'css-loader',
    options: {
      sourceMap: options.sourceMap
    }
  }

  const postcssLoader = {
    loader: 'postcss-loader',
    options: {
      sourceMap: options.sourceMap
    }
  }

  // generate loader string to be used with extract text plugin
  function generateLoaders(loader, loaderOptions) {
    const loaders = [exports.cacheLoader]

    // Extract CSS when that option is specified
    // (which is the case during production build)
    if (options.extract) {
      loaders.push({
        loader: MiniCssExtractPlugin.loader,
        options: {
          publicPath: '../../'
        }
      })
    } else {
      loaders.push('vue-style-loader')
    }

    loaders.push(cssLoader)

    if (options.usePostCSS) {
      loaders.push(postcssLoader)
    }

    if (loader) {
      if(loader === 'sass') {
        loaders.push('css-unicode-loader')
      }
      loaders.push({
        loader: loader + '-loader',
        options: Object.assign({}, loaderOptions, {
          sourceMap: options.sourceMap
        })
      })
    }

    return loaders
  }
  // https://vue-loader.vuejs.org/en/configurations/extract-css.html
  return {
    css: generateLoaders(),
    postcss: generateLoaders(),
    less: generateLoaders('less'),
    sass: generateLoaders('sass', {
      indentedSyntax: true
    }),
    scss: generateLoaders('sass'),
    stylus: generateLoaders('stylus'),
    styl: generateLoaders('stylus')
  }
}

// Generate loaders for standalone style files (outside of .vue)
exports.styleLoaders = function(options) {
  const output = []
  const loaders = exports.cssLoaders(options)

  for (const extension in loaders) {
    const loader = loaders[extension]
    output.push({
      test: new RegExp('\\.' + extension + '$'),
      use: loader
    })
  }
  return output
}

exports.createNotifierCallback = () => {
  const notifier = require('node-notifier')

  return (severity, errors) => {
    if (severity !== 'error') return

    const error = errors[0]
    const filename = error.file && error.file.split('!').pop()

    notifier.notify({
      title: packageConfig.name,
      message: severity + ': ' + error.name,
      subtitle: filename || '',
      icon: path.join(__dirname, 'logo.png')
    })
  }
}
function tryParse(jsonString, defaultValue = {}) {
  try {
    return JSON.parse(jsonString);
  } catch (err) {
    return defaultValue;
  }
}

const systemPath = path.resolve(__dirname,'../config/system/' + process.env.config);

function walkPath(configPath,  systemConfig) {
  let currentDirPath = path.join(systemPath, configPath);
  fs.readdirSync(currentDirPath).forEach(function (name) {
    let thisPath = path.join(configPath, name);
    let filePath = path.join(currentDirPath, name);
    let stat = fs.statSync(filePath);
    if (stat.isFile()) {
      let content = fs.readFileSync(filePath, "utf-8");
      systemConfig[name.substring(0, name.lastIndexOf("."))] = tryParse(content) ;
    } else if (stat.isDirectory()) {
      systemConfig[name] = {};
      walkPath(thisPath, systemConfig[name]);
    }
  });
}

exports.createConfig = function (params = {}) {
  const { ifStringify = true } = params;
  let systemConfig = {};
  walkPath("", systemConfig);

  if (ifStringify) {
    systemConfig = JSON.stringify(systemConfig);
  }

  return systemConfig;
}
