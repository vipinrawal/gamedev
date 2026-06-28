const { HRMInterpreter, validate } = require("./interpreter");
const levels = require("./levels");

function runLevel(name, level) {
  const vm = new HRMInterpreter({
    program: level.solution,
    inbox: level.inbox,
    floorSize: level.floorSize,
    floorInit: level.floorInit || {},
  });

  const result = vm.run();
  const verdict = validate(result, level.expectedOutbox);

  console.log(`\n[${name}]`);
  console.log(`  Status : ${verdict.pass ? "✅ PASS" : "❌ FAIL"}`);
  console.log(`  Reason : ${verdict.reason}`);
  if (verdict.pass) {
    console.log(`  Steps  : ${verdict.steps}`);
    console.log(`  Size   : ${verdict.size}`);
  }
}

// Run all levels
for (const [name, level] of Object.entries(levels)) {
  runLevel(name, level);
}