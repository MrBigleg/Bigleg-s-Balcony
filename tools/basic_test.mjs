import { Basic, SAMPLES } from '../site/src/basic.js';
for (const s of SAMPLES) { let plots = 0, sounds = 0, out = []; const b = new Basic(s.src, { print: t => out.push(t), cls() {}, plot() { plots++; }, sound() { sounds++; } });
  let n = 0; try { while (b.step(1000) && n++ < 100000); console.log(s.name, 'ok frames', n, 'plots', plots, 'sounds', sounds, out.join(' | ')); } catch (e) { console.log(s.name, 'ERR', e.msg || e.message); } }
for (const bad of ['10 PRINT "HI', '10 FROB 3', '10 NEXT I', '10 X = (3 + 2', '10 GOTO 50', '10 PRINT 1/0', 'PRINT 3', '10 FOR I=1 TO 3: PRINT I: NEXT I', '10 X=5: IF X>3 THEN PRINT "BIG": GOTO 30\n20 PRINT "NO"\n30 PRINT "END"']) {
  const out = []; try { const b = new Basic(bad, { print: t => out.push(t), cls() {}, plot() {}, sound() {} }); let n = 0; while (b.step(100) && n++ < 1000); console.log(JSON.stringify(bad), '->', out.join(',')); } catch (e) { console.log(JSON.stringify(bad), '-> ERR:', e.msg || e.message, '/', e.hint || ''); } }
