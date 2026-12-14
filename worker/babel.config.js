module.exports = {
  presets: [
    [
      "@babel/preset-env",
      {
        targets: {
          node: "26",
        },
      },
    ],
    [
      "@babel/preset-typescript",
      {
        allowDeclareFields: true,
      },
    ],
  ],
};
