module.exports = {
  runtimeCompiler: true,
  lintOnSave: false,
  productionSourceMap: false,
  devServer: {
    // Force native WS client/server in dev to avoid SockJS version checks
    // between parent window and iframe.
    transportMode: "ws",
  },
  chainWebpack: (config) => {
    // Electron app does not need browser prefetch/preload hints.
    ["prefetch", "preload", "prefetch-index", "preload-index"].forEach(
      (name) => {
        if (config.plugins.has(name)) config.plugins.delete(name);
      }
    );
  },
  configureWebpack: {
    optimization: {

    },
    externals: {
      vue: "Vue",
    },
  },
  pluginOptions: {
    electronBuilder: {
      outputDir: "dist_electron",
      builderOptions: {
        appId: "com.makerasia.ide",
        "mac": {
          "category": "public.app-category.productivity",
        },
        "dmg": {},
        "copyright": "Copyright © 2019 MakerAsia Co.,Ltd",
        extraResources: [
          {
            "from": "boards",
            "to": "../boards",
          },
          {
            "from": "platforms",
            "to": "../platforms",
          },
          {
            "from": "packages",
            "to": "../packages",
          },
          {
            "from": "plugins",
            "to": "../plugins",
          },
        ],
        "win": {
          "target": [
            {
              "target": "nsis",
            }
          ]
        },
        "nsis" : {
          "oneClick" : false,
          "perMachine" : false,
          "allowElevation" : false,
        }
        // options placed here will be merged with default configuration and passed to electron-builder
      },
      chainWebpackMainProcess: config => {
        // Chain webpack config for electron main process only
        console.log("chaingWebpackMainProcess");
        config.merge({
          externals: {
            serialport: "commonjs2 serialport",
            "@serialport/parser-readline":
              "commonjs2 @serialport/parser-readline",
            "@serialport/bindings-cpp": "commonjs2 @serialport/bindings-cpp",
          },
        });
      },
      chainWebpackRendererProcess: config => {
        // Chain webpack config for electron renderer process only
        // The following example will set IS_ELECTRON to true in your app
        config.plugin("define").tap(args => {
          args[0]["IS_ELECTRON"] = true;
          return args;
        });
      },
    },
  },
};
