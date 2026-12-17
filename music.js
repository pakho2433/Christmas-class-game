// Original instrumental arrangement of two traditional Christmas tunes.
// All voices are synthesized locally. Times in the score are eighth notes.
(() => {
  'use strict';
  const chords = {
    C:[48,55,60,64], F:[41,57,60,65], G:[43,55,59,62], G7:[43,53,59,62],
    Am:[45,57,60,64], D:[50,57,62,66], Dm:[50,57,62,65], Em:[40,55,59,64]
  };
  const events = [];
  let duration = 0;
  function bar(bpm, chord, line, beats=4) {
    const eighth = 30 / bpm;
    const add = (at,note,len,amp,kind) =>
      events.push([duration + at * eighth, note, len * eighth, amp, kind]);
    const [bass,...triad] = chords[chord];
    let pos = 0;
    for (const token of line.split(' ')) {
      const [pitch,len] = token.split('/').map(Number);
      if (pitch) {
        add(pos,pitch,len+.55,pos===0?.18:.155,'bell');
        if (len>2) add(pos+.04,pitch-12,len,.044,'felt');
      }
      pos+=len;
    }
    if(pos!==beats*2) throw new Error('Unexpected bar length: '+line);
    for(let beat=0;beat<beats;beat++) {
      if(beat===0 || (beats===4 && beat===2)) {
        add(beat*2,beat?bass+7:bass,1.94,.103,'bass');
      } else {
        triad.forEach((n,i)=>add(beat*2+i*.06,n,1.88,.042,'felt'));
      }
      if(beats===4) add(beat*2+1,triad[(beat+1)%3]+12,1,.025,'bell');
    }
    duration+=beats*2*eighth;
  }

  // Jingle Bells
  for (const last of [false,true]) {
    for (const c of ['C','C']) bar(118,c,'64/2 64/2 64/4');
    bar(118,'C','64/2 67/2 60/3 62/1');
    bar(118,'C','64/8');
    bar(118,'F','65/2 65/2 65/3 65/1');
    bar(118,'C','65/2 64/2 64/2 64/1 64/1');
    bar(118,'G7',last?'67/2 67/2 65/2 62/2':'64/2 62/2 62/2 64/2');
    bar(118,last?'C':'G',last?'60/6 67/2':'62/4 67/4');
  }
  // We Wish You a Merry Christmas, in waltz time
  const verse = [
    ['C','72/2 72/1 74/1 72/1 71/1'], ['F','69/2 69/2 69/2'],
    ['D','74/2 74/1 76/1 74/1 72/1'], ['G','71/2 67/2 67/2'],
    ['C','76/2 76/1 77/1 76/1 74/1'], ['Am','72/2 69/2 67/1 67/1'],
    ['G7','69/2 74/2 71/2'], ['C','72/4 67/2']
  ];
  const bridge = [
    ['C','72/2 72/2 72/2'], ['G','71/4 71/2'],
    ['Am','72/2 71/2 69/2'], ['G','67/4 67/2'],
    ['F','69/2 69/1 71/1 69/1 67/1'], ['C','64/2 67/2 67/1 67/1'],
    ['G7','69/2 74/2 71/2'], ['C','72/4 67/2']
  ];
  for (const [chord,line] of [...verse,...bridge,...verse]) bar(136,chord,line,3);
  bar(118,'G7','65/2 62/2 59/2 62/2');
  events.sort((a,b)=>a[0]-b[0]);

  let wanted=false, held=false, volume=.55, timer=null, master, origin, cursor=0;
  let index=0, waves;
  function playNote(t,pitch,len,level,kind) {
    const hz=440*2**((pitch-69)/12);
    function voice(rate,gain,dur,wave,attack) {
      const osc=ac.createOscillator(), env=ac.createGain();
      osc.frequency.value=hz*rate;
      if (wave) osc.setPeriodicWave(wave);
      env.gain.setValueAtTime(0,t);
      env.gain.linearRampToValueAtTime(gain,t+attack);
      env.gain.exponentialRampToValueAtTime(.00008,t+dur);
      osc.connect(env); env.connect(master);
      osc.start(t); osc.stop(t+dur+.012);
    }
    if (kind==='bell') {
      voice(1,level,len+.44,waves.bell,.009);
      voice(2.006,level*.16,.38,null,.006);
      voice(3.017,level*.05,.17,null,.005);
    } else voice(1,level,len+.28,waves[kind],.026);
  }
  function pump() {
    const now=ac.currentTime;
    while (origin+events[index][0]<now+.28) {
      const [at,...note]=events[index++];
      if (origin+at>=now-.02) playNote(Math.max(now,origin+at),...note);
      if (index===events.length) { index=0; origin+=duration; }
    }
  }
  function sync(){
    const run=wanted&&!held&&!document.hidden;
    if (!run && timer!==null) {
      clearInterval(timer); timer=null;
      cursor=(ac.currentTime-origin+duration)%duration;
      const old=master;
      old.gain.setTargetAtTime(0,ac.currentTime,.009);
      setTimeout(()=>old.disconnect(),100);
    }
    if (!run || timer!==null) return;
    try {
      audio();
      if (!waves) {
        const wave=partials=>ac.createPeriodicWave(new Float32Array(partials.length),new Float32Array(partials));
        waves={bell:wave([0,1,.16,.055,.015]),felt:wave([0,1,.38,.17,.06]),bass:wave([0,1,.50,.15])};
      }
      master=ac.createGain(); master.gain.value=volume;
      master.connect(ac.destination);
      index=events.findIndex(e=>e[0]>=cursor);
      if (index<0) { index=0; cursor=0; }
      origin=ac.currentTime+.035-cursor;
      pump();
      timer=setInterval(pump,75);
    } catch (_) { wanted=false; }
  }
  window.xmasMusic={
    start(){ wanted=true; sync(); return wanted; },
    stop(){ wanted=false; sync(); cursor=0; },
    pause(){ held=true; sync(); },
    resume(){ held=false; sync(); },
    setVolume(value) {
      if(!Number.isFinite(+value)) return;
      volume=Math.min(1,Math.max(0,+value));
      if(timer!==null) master.gain.setTargetAtTime(volume,ac.currentTime,.02);
    },
    get enabled(){ return wanted; }, get playing(){ return timer!==null; }, get volume(){ return volume; }
  };
  document.addEventListener('visibilitychange',sync);
})();
