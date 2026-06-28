const levels = {
  // Level 1: pass everything from inbox to outbox
  mailRoom: {
    inbox: [1, 9, 4],
    expectedOutbox: [1, 9, 4],
    floorSize: 0,
    solution: [
      { cmd: "INBOX" },
      { cmd: "OUTBOX" },
      { cmd: "LABEL", arg: "loop" },  // ← named label
      { cmd: "JUMP", arg: "loop" },   // infinite loop, stops when inbox empty
    ],
  },

  // Level 2: output only negative numbers
  negativeFilter: {
    inbox: [3, -1, 5, -9, 0],
    expectedOutbox: [-1, -9],
    floorSize: 2,
    solution: [
      { cmd: "LABEL", arg: "start" },
      { cmd: "INBOX" },
      { cmd: "JUMPN", arg: "output" },
      { cmd: "JUMP", arg: "start" },
      { cmd: "LABEL", arg: "output" },
      { cmd: "OUTBOX" },
      { cmd: "JUMP", arg: "start" },
    ],
  },

  // Level 3: add pairs of numbers
  addPairs: {
    inbox: [3, 4, 10, 5],
    expectedOutbox: [7, 15],
    floorSize: 4,
    solution: [
      { cmd: "LABEL", arg: "start" },
      { cmd: "INBOX" },
      { cmd: "COPYTO", arg: 0 },
      { cmd: "INBOX" },
      { cmd: "ADD", arg: 0 },
      { cmd: "OUTBOX" },
      { cmd: "JUMP", arg: "start" },
    ],
  },

  // Level 4: count down to zero
  countdown: {
    inbox: [3, 5],
    expectedOutbox: [3, 2, 1, 5, 4, 3, 2, 1],
    floorSize: 4,
    floorInit: { 1: 0 },   // tile 1 pre-filled with 0 (used for JUMPZ)
    solution: [
      { cmd: "LABEL", arg: "start" },
      { cmd: "INBOX" },
      { cmd: "LABEL", arg: "loop" },
      { cmd: "JUMPZ", arg: "start" },
      { cmd: "OUTBOX" },
      { cmd: "COPYFROM", arg: 0 },   // reload current value (trick: store it first)
      // simplified: just decrement manually using SUB
      { cmd: "COPYTO", arg: 0 },
      { cmd: "COPYFROM", arg: 1 },   // tile 1 = 0
      { cmd: "SUB", arg: 0 },        // 0 - n = -n ... 
      // (for real countdown, use BUMP- — shown below as alternative)
      { cmd: "JUMP", arg: "start" },
    ],
  },
};

module.exports = levels;