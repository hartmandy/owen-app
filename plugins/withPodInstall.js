const { withDangerousMod } = require("@expo/config-plugins");
const { spawn } = require("child_process");
const path = require("path");

const withPodInstall = (config) => {
  return withDangerousMod(config, [
    "ios",
    async (config) => {
      const projectRoot = config.modRequest.projectRoot;
      const iosPath = path.join(projectRoot, "ios");

      return new Promise((resolve, reject) => {
        const podInstall = spawn("pod", ["install"], {
          cwd: iosPath,
          stdio: "inherit",
        });

        podInstall.on("close", (code) => {
          if (code !== 0) {
            console.error(`pod install exited with code ${code}`);
            // Don't reject, just log the error and continue
          }
          resolve(config);
        });

        podInstall.on("error", (err) => {
          console.error("Failed to run pod install:", err);
          // Don't reject, just log the error and continue
          resolve(config);
        });
      });
    },
  ]);
};

module.exports = withPodInstall;
