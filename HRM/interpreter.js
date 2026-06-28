class HRMInterpreter {
  constructor({ program, inbox, floorSize = 10, floorInit = {} }) {
    this.originalProgram = program;
    this.originalInbox = [...inbox];

    this.program = this._compile(program); // resolve labels → indices
    this.inbox = [...inbox];
    this.outbox = [];
    this.floor = new Array(floorSize).fill(null);
    this.hand = null;
    this.pc = 0;
    this.steps = 0;

    // Pre-fill floor tiles if level needs it
    for (const [tile, val] of Object.entries(floorInit)) {
      this.floor[Number(tile)] = val;
    }
  }

  // --- Label resolution ---
  // Converts named labels like "loop:" into line indices
  _compile(program) {
    const labelMap = {};
    const instructions = [];

    // First pass: collect labels
    for (const instr of program) {
      if (instr.cmd === "LABEL") {
        labelMap[instr.arg] = instructions.length;
      } else {
        instructions.push(instr);
      }
    }

    // Second pass: resolve jump targets
    return instructions.map(instr => {
      if (["JUMP", "JUMPZ", "JUMPN"].includes(instr.cmd)) {
        const target = labelMap[instr.arg] ?? instr.arg;
        return { ...instr, arg: target };
      }
      return instr;
    });
  }

  // --- Single step ---
  step() {
    if (this.pc >= this.program.length) return { status: "END" };

    const { cmd, arg } = this.program[this.pc];
    this.steps++;

    switch (cmd) {
      case "INBOX":
        if (this.inbox.length === 0) return { status: "END" };
        this.hand = this.inbox.shift();
        break;

      case "OUTBOX":
        if (this.hand === null) return this._error("OUTBOX: nothing in hand");
        this.outbox.push(this.hand);
        this.hand = null;
        break;

      case "COPYTO":
        if (this.hand === null) return this._error("COPYTO: nothing in hand");
        this.floor[arg] = this.hand;
        break;

      case "COPYFROM":
        if (this.floor[arg] === null) return this._error(`COPYFROM: tile ${arg} is empty`);
        this.hand = this.floor[arg];
        break;

      case "ADD":
        if (this.hand === null) return this._error("ADD: nothing in hand");
        if (this.floor[arg] === null) return this._error(`ADD: tile ${arg} is empty`);
        this.hand += this.floor[arg];
        break;

      case "SUB":
        if (this.hand === null) return this._error("SUB: nothing in hand");
        if (this.floor[arg] === null) return this._error(`SUB: tile ${arg} is empty`);
        this.hand -= this.floor[arg];
        break;

      case "BUMP+":
        if (this.floor[arg] === null) return this._error(`BUMP+: tile ${arg} is empty`);
        this.floor[arg]++;
        this.hand = this.floor[arg];
        break;

      case "BUMP-":
        if (this.floor[arg] === null) return this._error(`BUMP-: tile ${arg} is empty`);
        this.floor[arg]--;
        this.hand = this.floor[arg];
        break;

      case "JUMP":
        this.pc = arg;
        return { status: "OK" };

      case "JUMPZ":
        if (this.hand === null) return this._error("JUMPZ: nothing in hand");
        if (this.hand === 0) { this.pc = arg; return { status: "OK" }; }
        break;

      case "JUMPN":
        if (this.hand === null) return this._error("JUMPN: nothing in hand");
        if (this.hand < 0) { this.pc = arg; return { status: "OK" }; }
        break;

      default:
        return this._error(`Unknown command: ${cmd}`);
    }

    this.pc++;
    return { status: "OK" };
  }

  // --- Run until END or error ---
  run(maxSteps = 1000) {
    let result;
    while (true) {
      result = this.step();
      if (result.status !== "OK") break;
      if (this.steps >= maxSteps) {
        return { success: false, error: "Infinite loop detected", steps: this.steps };
      }
    }

    if (result.status === "ERROR") {
      return { success: false, error: result.message, steps: this.steps };
    }

    return {
      success: true,
      outbox: this.outbox,
      steps: this.steps,
      size: this.program.length,
    };
  }

  // --- Snapshot (for step-by-step UI later) ---
  getState() {
    return {
      pc: this.pc,
      hand: this.hand,
      inbox: [...this.inbox],
      outbox: [...this.outbox],
      floor: [...this.floor],
      steps: this.steps,
    };
  }

  _error(message) {
    return { status: "ERROR", message };
  }
}

// --- Validate result against expected outbox ---
function validate(result, expectedOutbox) {
  if (!result.success) return { pass: false, reason: result.error };
  const match =
    result.outbox.length === expectedOutbox.length &&
    result.outbox.every((v, i) => v === expectedOutbox[i]);
  return {
    pass: match,
    reason: match ? "Correct!" : `Expected [${expectedOutbox}] but got [${result.outbox}]`,
    steps: result.steps,
    size: result.size,
  };
}

module.exports = { HRMInterpreter, validate };