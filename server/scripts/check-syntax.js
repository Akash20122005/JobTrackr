const { execFileSync } = require("node:child_process");

for (const file of ["src/app.js", "src/server.js"]) {
  execFileSync(process.execPath, ["--check", file], { stdio: "inherit" });
}
