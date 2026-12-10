const {
  withAppBuildGradle,
  withGradleProperties,
  AndroidConfig,
} = require("@expo/config-plugins");

module.exports = function withAndroidFlavor(config) {
  // Add product flavors to app/build.gradle
  config = withAppBuildGradle(config, (config) => {
    let buildGradle = config.modResults.contents;

    // Check if flavors are already added
    if (buildGradle.includes("flavorDimensions")) {
      return config;
    }

    // Add flavor dimensions and product flavors in the android block
    const flavorsConfig = `
    flavorDimensions "store"
    productFlavors {
        play {
            dimension "store"
        }
        amazon {
            dimension "store"
        }
    }
`;

    // Insert after the defaultConfig block
    buildGradle = buildGradle.replace(
      /(defaultConfig\s*\{[\s\S]*?\n    \})/,
      `$1${flavorsConfig}`
    );

    config.modResults.contents = buildGradle;

    return config;
  });

  // Add gradle properties
  config = withGradleProperties(config, (config) => {
    // Remove any existing flavor properties first
    config.modResults = config.modResults.filter(
      (item) =>
        ![
          "android.defaultConfig.buildType",
          "defaultFlavorDimension",
          "defaultFlavor",
        ].includes(item.key)
    );

    // Add flavor properties for local development
    config.modResults.push({
      type: "property",
      key: "defaultFlavorDimension",
      value: "store",
    });

    config.modResults.push({
      type: "property",
      key: "defaultFlavor",
      value: "play",
    });

    return config;
  });

  return config;
};
