function runCode(){
  const code = Blockly.JavaScript.workspaceToCode(workspace);
  const codeArr = code.split('\n').filter(c => c != "");
  const inbox = [1,2,3,4,5,6];
  const outbox = [];
  const floor = [ , , , ];
  const steps = [];
  let hand = null;

  let i = 0;
  while (inbox.length > 0) {
    if(codeArr[i]=='inbox'){
      hand = inbox.shift()
      steps.push({inbox : [...inbox], floor, outbox: [...outbox], hand});
      i++
    }

    
    if(codeArr[i]?.includes('copyto')){
      const index = codeArr[i].split(' ')[1];
      floor[index] = hand;
      hand = null;
      i++
    }
    
    if(codeArr[i]?.includes('addto')){
      const index = codeArr[i].split(' ')[1];
      hand = floor[index] + hand;
      i++
    }
    
    if(codeArr[i]=='outbox'){
      outbox.push(hand)
      hand = null;
      steps.push({inbox : [...inbox], floor, outbox: [...outbox], hand});
      i++
    }
    
    if(codeArr[i]=='jump'){
      i = 0
    }
    
    // console.log(floor, inbox, outbox)
    // steps.push({inbox : [...inbox], floor, outbox, hand});
    if(i == codeArr.length) break;
  }
  console.log(steps)
}
