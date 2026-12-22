import fs from 'node:fs/promises';
import path from 'node:path';
import { Presentation, PresentationFile } from '@oai/artifact-tool';

const dir = process.cwd();
const build = path.join(dir, '.slide-build');
const skill = '/Users/tolulopeadelye/.codex/plugins/cache/openai-primary-runtime/presentations/26.1213.12000/skills/presentations';
const python = '/Users/tolulopeadelye/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/bin/python3';
const { finalizePresentation, makeSpeakerNotesParagraphs } = await import(skill + '/container_tools/artifact_tool_utils.mjs');
const { defineLayoutSlot, fillLayoutSlot } = await import(skill + '/container_tools/native_layout_slots.mjs');

const W = 1280, H = 720;
const p = Presentation.create({slideSize:{width:W,height:H}});
const c = {paper:'#FFF9EF', ink:'#281B31', muted:'#62536A', lilac:'#E8DDFC', violet:'#5B3478', orange:'#FFB788', pale:'#FFE6D4', white:'#FFFFFF', line:'#CEBFCE'};
const family = 'Arial';
const frame = (left,top,width,height) => ({left,top,width,height});
const outline = {fill:'none',style:'solid',width:0};
const source = 'Gynix Afrika, WHALE Fellowship — https://whalefellowship.com/';
const method = 'Stanford d.school, Design Thinking Bootleg — https://dschool.stanford.edu/tools/design-thinking-bootleg';
const style = (size,color=c.ink,bold=false) => ({typeface:family,fontSize:size+'pt',color,bold,verticalAlignment:'top',insets:0,wrap:'square',autoFit:'none'});
function box(s,x,y,w,h,fill,name='Background panel',geometry='rect') {
  return s.shapes.add({name,geometry,position:frame(x,y,w,h),fill,line:outline});
}
function txt(s,words,x,y,w,h,size=20,options={}) {
  const {color=c.ink,bold=false,name='Text',align='left'}=options;
  const shape=s.shapes.add({name,geometry:'textbox',position:frame(x,y,w,h),fill:'none',line:outline});
  shape.text=words;
  shape.text.style={...style(size,color,bold),alignment:align};
  return shape;
}
function label(s,words,x,y,w=500,color=c.violet) {
  txt(s,words,x,y,w,26,12,{color,bold:true,name:'Section label'});
}
function notes(s,cues,sources=[]) {
  s.speakerNotes.text=makeSpeakerNotesParagraphs({cues,sources});
}
const master=p.masters.add('WHALE workshop');
const layouts={};
for (const [name,dark] of [['Workshop',false],['Discussion',true]]) {
  const layout=p.layouts.add(name);
  layout.setParentLayoutId(master.id);
  const title=defineLayoutSlot(layout,{name:'Title',type:'title',index:0,position:frame(72,95,1136,72),style:style(39,dark?c.paper:c.ink,true)});
  const subtitle=defineLayoutSlot(layout,{name:'Subtitle',type:'subtitle',index:1,position:frame(74,172,1130,64),style:style(18,dark?c.lilac:c.muted)});
  layouts[name]={layout,title,subtitle};
}
function page(section,head,sub,{dark=false,bg}={}) {
  const {layout,title,subtitle}=layouts[dark?'Discussion':'Workshop'];
  const s=p.slides.add({layoutId:layout.id});
  s.background.fill=bg??(dark?c.ink:c.paper);
  label(s,section,74,55,700,dark?c.orange:c.violet);
  const headline=fillLayoutSlot(s,title,head);
  const deckline=fillLayoutSlot(s,subtitle,sub);
  // Apply explicit styles for portable rendering while keeping the title and subtitle placeholders.
  headline.text.style=style(39,dark?c.paper:c.ink,true);
  deckline.text.style=style(18,dark?c.lilac:c.muted);
  return s;
}
function panel(s,head,body,x,y,w,{color=c.ink,bodyColor=c.muted,size=20}={}) {
  txt(s,head,x,y,w,39,23,{bold:true,color,name:'Panel heading'});
  txt(s,body,x,y+48,w,118,size,{color:bodyColor});
}
function row(s,head,body,y,{x=74,labelW=230,bodyW=850,dark=false}={}) {
  box(s,x,y,labelW+bodyW+36,1,dark?'#66566E':c.line,'Row divider');
  txt(s,head,x,y+14,labelW,45,19,{bold:true,color:dark?c.orange:c.ink,name:'Panel heading'});
  txt(s,body,x+labelW+36,y+14,bodyW,56,19,{color:dark?c.paper:c.muted});
}
function strip(s,words,y=576,{dark=false}={}) {
  box(s,74,y,1132,65,dark?c.violet:c.lilac,'Takeaway background');
  txt(s,words,96,y+16,1088,40,18,{bold:true,color:dark?c.paper:c.ink,name:'Takeaway'});
}

// 1. Cover
{
  const s=p.slides.add();
  s.background.fill=c.ink;
  const b=await fs.readFile(path.join(build,'cover.png'));
  s.images.add({blob:b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),contentType:'image/png',
    alt:'Illustration of a schoolgirl placing a folded question slip into a box as others listen',
    fit:'cover',position:frame(685,0,595,720)});
  box(s,0,0,685,720,c.ink,'Cover text background');
  label(s,'WHALE FELLOWSHIP WORKSHOP',72,100,540,c.orange);
  txt(s,'Design thinking\nfor women’s\nhealth',70,174,595,286,53,{color:c.paper,bold:true,name:'Title'});
  txt(s,'A hands-on guide to solving problems\nwith the people who face them',74,503,570,90,21,{color:c.lilac,name:'Subtitle'});
  notes(s,['Ask fellows to recall one moment in a health session when participants struggled to take part. Tell them they will leave with a way to investigate that moment and try a small change.'],[source]);
}

// 2. Ground the lesson in fieldwork
{
  const s=page('THE GIRLS’ CLUB CASE','Why did the room go quiet?','A fictional practice case for your Gynix Girls’ Club fieldwork');
  box(s,74,259,710,292,c.lilac);
  txt(s,'You invite questions at a school session on periods. The room goes quiet. Afterward, two girls ask questions privately.',105,299,645,209,30,{bold:true});
  panel(s,'Discuss in pairs','What might explain the silence? Write down two possibilities and one thing you would ask to learn more.',826,293,370);
  notes(s,['Give pairs one minute. Invite answers about privacy, language, time, or whether participants had questions at all. Use the differences to show why the team needs to listen.','The fellowship site describes school-based fieldwork through the Gynix Girls’ Club and a research report. This case and every result in the deck are fictional.'],[source]);
}

// 3. Overview
{
  const s=page('THE METHOD','Five things to do when you’re stuck','Design thinking means learning from people and using what you learn to try a small change');
  const stages=[['1','Listen','Find out what makes it hard to take part.'],['2','Name the need','Write one question your team can work on.'],['3','Think of options','Compare ways to meet the same need.'],['4','Make a draft','Create something a peer can try.'],['5','Try it','Record what happened and improve the draft.']];
  for(const [i,[n,h,b]] of stages.entries()) {
    const x=74+i*229;
    box(s,x,273,213,4,i===4?c.orange:c.violet,'Step marker');
    txt(s,n,x,299,70,60,35,{color:c.violet,bold:true,name:'Step number'});
    txt(s,h,x,379,214,42,18.5,{bold:true,name:'Panel heading'});
    txt(s,b,x,429,198,113,18,{color:c.muted});
  }
  strip(s,'Use the same five steps for a Girls’ Club session, a Gynix Circle or another outreach activity.');
  notes(s,['Point back from trying a draft to listening. Ask what the team might revisit if girls ignore a question box. The standard terms are empathise, define, ideate, prototype and test. Fellows can move back and forth between these steps as they learn.'],[method,source]);
}

// 4. Listen
{
  const s=page('1  LISTEN','Listen to girls and school staff','Ask girls what happened during a session. Ask a teacher or facilitator how the room was set up');
  box(s,74,260,688,291,c.pale);
  const q=['“What happened during question time?”','“What made it easier or harder to speak up?”','“What would have helped in that moment?”'];
  q.forEach((a,i)=>txt(s,a,102,292+i*76,630,64,21,{bold:true}));
  panel(s,'Before fieldwork','Agree on permissions with your supervisor and school. Explain why you’re asking and let people skip any question.',810,266,381,{size:19});
  txt(s,'Keep notes free of names and personal health details.',810,462,379,90,19,{color:c.muted,bold:true});
  strip(s,'Bring back a short note on what girls said and what you observed, without names.',575);
  notes(s,['For workshop practice, use adult peers or fictional answers. Before any real student activity, follow the school and fellowship’s procedures for consent, assent and safeguarding.','Pair up within your fellowship team. One fellow asks open questions and the other records exact words where appropriate, plus what they notice about the setup. With approval, invite views from girls who spoke, stayed quiet or prefer another language. A teacher can help explain the setup, while students can describe how it felt to use it.'],[method]);
}

// 5. Make sense of the notes
{
  const s=page('1  LISTEN','Compare notes with your fellowship team','Use these fictional notes to practise telling what happened apart from what you think it means');
  const entries=[
    ['What we heard','“I had a question, but everyone would turn and look.”'],
    ['What we saw','Two girls waited until the room cleared before asking.'],
    ['What we think','Some girls may want a way to ask without drawing attention.'],
    ['What to check','Would writing help? Could handwriting or the box location give someone away?']
  ];
  entries.forEach(([a,b],i)=>row(s,a,b,259+i*79,{labelW:220,bodyW:875}));
  notes(s,['Ask which line is a guess. Have fellows suggest another possible reason for waiting, such as wanting more time or a one-to-one answer.','Have each fellow read one observation, then group notes about the same moment. Look for a counterexample, such as a girl who could ask comfortably or someone who stayed quiet because the session ran out of time. A pattern from a few people gives your team something to check.'],[method]);
}

// 6. Name the need
{
  const s=page('2  NAME THE NEED','Turn the need into a question','Use your notes to pick one obstacle your team can address in a session',{dark:true});
  box(s,74,269,1132,228,c.violet);
  txt(s,'How could we help Girls’ Club participants ask questions during a session without drawing attention to themselves?',109,304,1062,158,36,{color:c.paper,bold:true});
  txt(s,'Your turn   How could we help [who] do [what] when [barrier]?',75,554,1130,59,20,{color:c.orange,bold:true});
  txt(s,'Bring one question and the notes that support it to your next team meeting.',75,613,1125,45,17,{color:c.lilac});
  notes(s,['Invite fellows to underline the people, the action and the barrier. Ask whether the question leaves room for paper, spoken and other ways to help.','A question like “How could we increase participation?” covers too many moments. Focus on asking questions at the end of a session because your notes point there and your team can change that activity. If girls describe a different obstacle later, rewrite the question before choosing a new solution.'],[method]);
}

// 7. Options
{
  const s=page('3  THINK OF OPTIONS','Give your team several ways to help','Ask each fellow to sketch three ways to help. Include one idea that works without writing');
  const ideas=[['Folded slips','Everyone can fold a slip and drop it into a box. Blank slips are welcome.'],['Private check-in','Offer a place to speak with an approved facilitator after the session.'],['Question prompts','Offer common questions on cards that girls can select without writing.']];
  ideas.forEach(([h,b],i)=>{
    const x=74+382*i;
    box(s,x,268,340,4,c.violet,'Idea marker');
    panel(s,h,b,x,301,334,{size:20});
  });
  strip(s,'Who might each idea leave out? Think about language and how girls prefer to ask.');
  notes(s,['Ask everyone to write independently first so the first person to speak does not set the direction. Read out each idea before evaluating it.','Ask who could use each idea. For example, a printed prompt could help someone who does not want to write, while a private conversation could help someone who wants to ask follow-up questions. Ask the school contact which options fit the room, staffing and time.'],[method]);
}

// 8. Choose a first test
{
  const s=page('3  THINK OF OPTIONS','Choose one idea for a small test','Look for an idea that addresses what you heard and that your team can try safely');
  const criteria=[
    ['Does it help?','A folded slip could let a girl submit a question without speaking.'],
    ['Can we try it?','Paper and a box are enough for a practice run.'],
    ['Who is left out?','Some girls may need a spoken option or instructions in another language.']
  ];
  criteria.forEach(([a,b],i)=>row(s,a,b,266+i*90,{labelW:253,bodyW:843}));
  strip(s,'Tell your team why you chose folded slips and what you still need to find out.');
  notes(s,['Ask students which idea they would choose if no private spot were available. Ask who would need to approve the setup before it could run in school.','Have each fellow point to one piece of evidence for their choice. The folded slip fits the concern about speaking publicly and is easy to rehearse. Write down the remaining question about privacy so it guides the test.'],[method]);
}

// 9. Prototype
{
  const s=page('4  MAKE A DRAFT','Make a version people can try','Use paper and a box to rehearse the exact moment when someone wants to ask a question');
  box(s,74,255,565,345,c.lilac,'Paper slip demonstration background');
  box(s,125,285,466,284,c.white,'Sample paper slip');
  label(s,'WORDS ON THE SLIP',152,314,390);
  txt(s,'Write a general question,\nor leave the slip blank.',152,357,399,92,24,{bold:true});
  txt(s,'Leave off your name.\nFold the slip before you drop it in.',152,467,406,76,18,{color:c.muted});
  panel(s,'Set up the room','Give everyone the same slip. Put the box where everyone can reach it without passing their slip to someone else.',684,270,507,{size:20});
  panel(s,'Split up the rehearsal','One fellow runs the activity. Another plays a participant using a made-up question. A third watches what happens.',684,451,507,{size:18});
  txt(s,'Bring your sample slip and a short script to the next team practice.',75,622,1127,40,17,{bold:true,color:c.violet});
  notes(s,['Write the exact words the facilitator will say, then sketch where the box goes. Rehearse the handoff from hearing the instruction to dropping in a slip. The draft can be a script, a paper sketch or a role-play, depending on what the team needs to learn.','For a school pilot, agree who can read slips and how to handle personal concerns, disclosures and disposal with the supervisor. Share only appropriate general questions with the group.'],[method]);
}

// 10. Test
{
  const s=page('5  TRY IT','Watch someone use the draft','Use made-up questions with peers first. Plan any school test with your supervisor');
  row(s,'Give them a task','“You have a question about today’s session. Show me what you would do.”',262,{labelW:245,bodyW:850});
  row(s,'Watch quietly','Can they tell that a blank slip is allowed? Can they find the box and use it without help?',348,{labelW:245,bodyW:850});
  row(s,'Ask afterward','“What felt awkward?” “What would make this easier to use?”',434,{labelW:245,bodyW:850});
  strip(s,'Count how many find the box unaided. Count how many know they can leave the slip blank.');
  notes(s,['Assign one fellow to read the task and a second fellow to watch. Ask the observer to note what people do, where they pause and what they ask.','Record the total who tried alongside each count. Ask what felt awkward privately and let people skip the question. If the school and supervisor approve a trial, agree how to invite student feedback before the session and how to keep it private.'],[method]);
}

// 11. Learn from the result
{
  const s=page('5  TRY IT','Change one thing and try again','Example results from a fictional practice run with five adult peers',{bg:c.lilac});
  box(s,74,259,401,306,c.ink);
  txt(s,'3 of 5',105,283,349,104,62,{color:c.paper,bold:true,name:'Example result'});
  txt(s,'understood they could hand in a blank slip.',107,409,330,110,23,{color:c.lilac});
  panel(s,'What got in the way','Two peers thought everyone had to write a question before handing in a slip.',532,266,643,{size:19});
  panel(s,'What to change','Read the blank-slip option aloud. Try the revised instructions with new peers.',532,421,643,{size:19});
  txt(s,'In an approved school trial, ask privately whether girls felt comfortable using the box.',76,600,1127,52,17,{color:c.ink,bold:true});
  notes(s,['Ask fellows why a small check with peers cannot tell them whether school participants will feel comfortable. Invite one possible way to ask about comfort without requiring disclosure.','Use new peers to reduce the effect of remembering the instructions. If the wording still trips people up, ask them to explain how they interpreted it.'],[method]);
}

// 12. Link to fieldwork and research
{
  const s=page('FROM PRACTICE TO FIELDWORK','Turn your field notes into a research record','Write enough for another fellow to understand what your team tried and why');
  const records=[
    ['Before a trial','Record what you heard, the problem you chose and what you expect the draft to improve.'],
    ['During the trial','Save the version you used. With approval, record counts and optional feedback without names.'],
    ['After the trial','Write what changed, what you still don’t know and what you’ll try next.']
  ];
  records.forEach(([a,b],i)=>row(s,a,b,264+i*90,{labelW:239,bodyW:857}));
  strip(s,'Ask your supervisor how to use the record in your fellowship research report.');
  notes(s,['Example: record how many participants found the box without a prompt and how many took part in an optional feedback check. Keep the denominators with the counts.','A count of slips shows use of the activity. It cannot by itself establish whether more people felt comfortable, learned more, or changed behaviour. Agree on record handling and reporting with your supervisor.'],[source]);
}

// 13. Practical group work
{
  const s=page('TEAM PRACTICE','Try the method in 20 minutes','Choose one problem from a school session, such as confusing instructions or an inconvenient time');
  const items=[
    ['4 min','In pairs, use a made-up scenario. Ask what happened the last time.'],
    ['4 min','Write one “How could we…” question. List three possible ways to help.'],
    ['6 min','Pick one idea and make a paper draft or rehearse how it would work.'],
    ['6 min','Let another team try it. Watch, ask what felt awkward and name one change.']
  ];
  items.forEach(([a,b],i)=>row(s,a,b,265+i*82,{labelW:134,bodyW:962}));
  notes(s,['Materials are paper, pens and a timer. Use invented details and keep role-play about the activity.','Ask each team to appoint a timekeeper and to keep its first draft to one sheet or a 30-second rehearsal. Give teams notice before each switch.'],[method]);
}

// 14. Share back
{
  const s=page('TEAM PRACTICE','Share what your test taught you','Give your team one minute to share the result');
  box(s,74,253,1132,321,c.pale);
  const prompts=['We wanted to help ___ do ___.','We tried ___.','We saw or heard ___.','Next we’ll change ___ and try it with ___.'];
  prompts.forEach((v,i)=>txt(s,v,104,282+68*i,1050,54,28,{bold:true}));
  txt(s,'Ask the group what you should check next.',76,607,1126,43,18,{color:c.muted});
  notes(s,['Listen for a specific behaviour, such as someone looking under the instructions or asking where to hand in a slip. Ask what the group plans to change because of that observation.','Encourage teams to name who should try the next version, particularly anyone missing from the first round.'],[method]);
}

// 15. Close
{
  const s=page('BACK TO YOUR FELLOWSHIP PROJECT','Pick one moment to improve','Bring it to your team before your next fieldwork planning meeting',{dark:true});
  box(s,74,256,1132,309,c.violet);
  txt(s,'Who is having trouble?',109,292,1062,74,32,{color:c.paper,bold:true});
  txt(s,'What do we need to learn from them?',109,372,1062,74,32,{color:c.paper,bold:true});
  txt(s,'What could we try on a small scale?',109,452,1062,74,32,{color:c.paper,bold:true});
  txt(s,'Further reading   Stanford d.school’s Design Thinking Bootleg',75,604,1130,30,14,{color:c.lilac,name:'Further reading'});
  notes(s,['Close by asking each fellow to write the person, the moment and one question for their team. Before a real field test, ask the supervisor what permissions apply.'],[source,method]);
}

if(p.slides.items.length!==15) throw new Error('The workshop must contain exactly 15 slides');
const candidate=path.join(build,'expanded-reviewed-candidate.pptx');
await (await PresentationFile.exportPptx(p)).save(candidate);
const candidateDir=path.join(build,'expanded-preview');
await fs.mkdir(candidateDir,{recursive:true});
for(const [i,s] of p.slides.items.entries()) {
  const png=await p.export({slide:s,format:'png',scale:1});
  await fs.writeFile(path.join(candidateDir,'slide-'+String(i+1).padStart(2,'0')+'.png'),new Uint8Array(await png.arrayBuffer()));
}
const result=await finalizePresentation({
  workspaceDir:dir,candidatePath:candidate,
  finalPath:path.join(dir,'output','WHALE Fellowship - Design Thinking Workshop (Expanded).pptx'),
  pythonExecutable:python,
  integrityValidatorPath:path.join(skill,'container_tools/inspect_presentation_package_integrity.py'),
  layoutValidatorPath:path.join(skill,'container_tools/inspect_presentation_layout_geometry.py'),
  layoutArgs:['--expected-slide-size-emu','12192000,6858000','--validate-bullet-geometry'],
  explicitTotalSlideCount:15,fontPolicy:{basis:'design',families:[family]},
  verifyArtifactToolImport:true,
  receiptPath:path.join(build,'expanded-validation.json'),
  sourcePresentationPath:path.join(dir,'output','WHALE Fellowship - Design Thinking Workshop.pptx')
});
console.log(result.finalPath ?? result);
