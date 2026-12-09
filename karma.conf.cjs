module.exports = (config) => {
  config.set({
    basePath: "",
    frameworks: ["jasmine"],
    files: ["src/**/*.spec.ts", "src/**/*.spec.tsx"],
    preprocessors: {
      "src/**/*.spec.ts": ["webpack"],
      "src/**/*.spec.tsx": ["webpack"],
    },
    webpack: {
      mode: "development",
      devtool: "inline-source-map",
      resolve: {
        extensions: [".tsx", ".ts", ".js"],
      },
      module: {
        rules: [
          {
            test: /\.tsx?$/,
            exclude: /node_modules/,
            use: {
              loader: "ts-loader",
              options: { transpileOnly: true },
            },
          },
        ],
      },
    },
    reporters: ["progress"],
    browsers: ["jsdom"],
    singleRun: true,
    autoWatch: false,
  });
};
