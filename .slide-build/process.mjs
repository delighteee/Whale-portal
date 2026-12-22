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
const article = 'Sarah Gibbons, Design Thinking 101, Nielsen Norman Group — https://www.nngroup.com/articles/design-thinking/';
const method = 'Stanford d.school, Design Thinking Bootleg — https://dschool.stanford.edu/tools/design-thinking-bootleg';
const empathySource = 'Rachel Krause and Sarah Gibbons, Empathy Mapping, Nielsen Norman Group — https://www.nngroup.com/articles/empathy-mapping/';
const mappingSource = 'Sarah Gibbons, UX Mapping Methods Compared, Nielsen Norman Group — https://www.nngroup.com/articles/ux-mapping-cheat-sheet/';
const prioritiesSource = 'Sarah Gibbons, 5 Prioritization Methods in UX Roadmapping, Nielsen Norman Group — https://www.nngroup.com/articles/prioritization-methods/';
const testingSource = 'Kate Moran and Maria Rosala, Usability Testing 101, Nielsen Norman Group — https://www.nngroup.com/articles/usability-testing-101/';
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
const master=p.masters.add('Design thinking');
const layouts={};
for (const [name,dark] of [['Light',false],['Dark',true]]) {
  const layout=p.layouts.add(name);
  layout.setParentLayoutId(master.id);
  const title=defineLayoutSlot(layout,{name:'Title',type:'title',index:0,position:frame(72,95,1136,72),style:style(39,dark?c.paper:c.ink,true)});
  const subtitle=defineLayoutSlot(layout,{name:'Subtitle',type:'subtitle',index:1,position:frame(74,172,1130,64),style:style(18,dark?c.lilac:c.muted)});
  layouts[name]={layout,title,subtitle};
}
function page(section,head,sub,{dark=false,bg}={}) {
  const {layout,title,subtitle}=layouts[dark?'Dark':'Light'];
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
  const art=await fs.readFile(path.join(build,'general-cover.png'));
  s.images.add({blob:art,contentType:'image/png',alt:'Illustration of two people testing a small sign on a model floor plan',
    fit:'cover',position:frame(685,0,595,720)});
  box(s,0,0,685,720,c.ink,'Cover text background');
  txt(s,'Design thinking\nfor problem\nsolving',70,140,595,286,53,{color:c.paper,bold:true,name:'Title'});
  txt(s,'What happens in each phase and\nhow it guides the next decision',74,473,570,92,21,{color:c.lilac,name:'Subtitle'});
  notes(s,['Introduce design thinking as a way to understand an uncertain problem before investing in a solution. The cover is an illustration.'],[article,method]);
}

// 2. Define design thinking
{
  const s=page('THE APPROACH','What is design thinking?','Use it when people face a problem and you’re still learning what would help');
  box(s,74,253,688,315,c.lilac);
  txt(s,'Design thinking uses evidence from people’s experiences to understand a problem and test ways to solve it.',104,293,615,222,29,{bold:true});
  panel(s,'Start with people','Find out what people are trying to do and what makes it hard.',808,271,386,{size:19});
  panel(s,'Learn by trying','Make a small version of an idea and see how people use it. Let the result guide what you do next.',808,429,386,{size:19});
  notes(s,['The approach combines research and experimentation. It helps teams work through two uncertainties: whether they have understood the right problem and whether a proposed change helps. A product, service or everyday process can all be subjects of design thinking.'],[article]);
}

// 3. Six phases with the article’s groupings
{
  const s=page('THE METHOD','The six stages of design thinking','Nielsen Norman Group groups the stages into three parts');
  const stages=[
    ['Understand','Empathise','Learn what people experience.','Define','Name the problem to solve.'],
    ['Explore','Ideate','Generate possible solutions.','Prototype','Make a simple version to try.'],
    ['Put it into use','Test','See what works for people.','Implement','Introduce and maintain the change.']
  ];
  stages.forEach(([group,a,bodyA,b,bodyB],i)=>{
    const x=74+382*i;
    box(s,x,254,340,4,i===2?c.orange:c.violet,'Group marker');
    txt(s,group,x,279,336,52,24,{bold:true,name:'Panel heading'});
    txt(s,a,x,355,336,38,19,{bold:true,color:c.violet,name:'Phase'});
    txt(s,bodyA,x,393,335,55,18,{color:c.muted});
    txt(s,b,x,466,336,38,19,{bold:true,color:c.violet,name:'Phase'});
    txt(s,bodyB,x,504,335,70,18,{color:c.muted});
  });
  strip(s,'What you learn can send you back to an earlier stage.',596);
  notes(s,['Nielsen Norman Group calls the three groupings Understand, Explore and Materialize. The slide uses “Put it into use” for the final group. Stanford d.school describes five modes. This presentation includes NN/g’s explicit implementation stage.'],[article,method]);
}

// 4. Empathise
{
  const s=page('1  EMPATHISE','Understand the experience','What are people trying to do, and what makes it easy or hard?');
  const items=[
    ['Interviews','Ask people to describe a recent experience and what mattered to them.'],
    ['Observation','Watch how people complete a task. Notice where they pause or find another way.'],
    ['Review existing feedback','Look for repeated concerns in comments, requests or support records.']
  ];
  items.forEach(([a,b],i)=>row(s,a,b,266+88*i,{labelW:290,bodyW:804}));
  strip(s,'What you leave with is a set of observations and questions you still need to answer.');
  notes(s,['Interviews help uncover people’s reasons and expectations. Observation reveals actions people may forget to mention, including workarounds. Existing feedback broadens the view but may miss people who never reported a problem. Ask permission and collect only what you need.'],[article,method]);
}

// 5. Empathy map
{
  const s=page('1  EMPATHISE','Organise research with an empathy map','Use four prompts to pull together what you learned about a person or group');
  const prompts=[
    ['Says','What did people tell you directly?'],
    ['Does','What did you see them do?'],
    ['Thinks','What seems to be on their mind?'],
    ['Feels','What emotions came through, and when?']
  ];
  prompts.forEach(([a,b],i)=>{
    const x=74+(i%2)*571,y=255+Math.floor(i/2)*148;
    box(s,x,y,537,123,i===0||i===3?c.lilac:c.pale,'Empathy map section');
    txt(s,a,x+24,y+18,485,37,22,{bold:true,name:'Panel heading'});
    txt(s,b,x+24,y+65,486,40,18,{color:c.muted});
  });
  strip(s,'Mark which notes come from research and which are guesses to check.');
  notes(s,['Quotes and observed actions provide direct evidence. Thoughts and feelings may come from what someone reported, or they may be the team’s interpretation. Mark inferred information and return to participants when it matters for a decision.'],[empathySource]);
}

// 6. Define
{
  const s=page('2  DEFINE','Choose the problem to work on','Which need is supported by evidence and specific enough to address?');
  row(s,'Group similar notes','Put related observations together. Name the pattern and check where it differs.',266,{labelW:254,bodyW:840});
  row(s,'Map the journey','Write the steps people take in order. Mark where a need goes unmet.',354,{labelW:254,bodyW:840});
  row(s,'Frame the question','Ask “How could we help [people] do [task] when [obstacle] gets in the way?”',442,{labelW:254,bodyW:840});
  strip(s,'End with one question that leaves room for several possible solutions.');
  notes(s,['Grouping notes is also called affinity mapping. A journey map helps locate a need in time. A focused problem question names the group, the goal and the obstacle. Check it against the research before exploring solutions.'],[article,mappingSource,method]);
}

// 7. Ideate
{
  const s=page('3  IDEATE','Generate several possible solutions','What different approaches could meet the same need?');
  const items=[
    ['Silent idea writing','Give everyone time to jot down ideas before hearing what others suggest.'],
    ['Group brainstorming','Share ideas freely. Combine or extend them to create more options.'],
    ['Quick sketching','Draw or describe how an idea would work so others can react to it.']
  ];
  items.forEach(([a,b],i)=>{
    const x=74+382*i;
    box(s,x,266,340,4,c.violet,'Activity marker');
    txt(s,a,x,298,336,61,20,{bold:true,name:'Panel heading'});
    txt(s,b,x,369,335,145,19,{color:c.muted});
  });
  strip(s,'Use the problem question to select a shortlist after you generate ideas.');
  notes(s,['Silent idea writing is sometimes called brainwriting. It gives people time to develop their own ideas before group discussion. Keep generation and evaluation as separate moments so people can explore without committing to a proposal.'],[article,method]);
}

// 8. Impact and effort matrix
{
  const s=page('3  IDEATE','Use an impact–effort matrix','Compare expected benefit for the people affected with the work it would take');
  const x=266,y=317,w=752,h=215;
  txt(s,'Lower effort',x,274,341,32,18,{bold:true,name:'Panel heading'});
  txt(s,'Higher effort',x+w/2+16,274,341,32,18,{bold:true,name:'Panel heading'});
  txt(s,'Higher impact',75,347,178,45,18,{bold:true,name:'Panel heading'});
  txt(s,'Lower impact',75,455,178,45,18,{bold:true,name:'Panel heading'});
  const grid=[
    ['Test early',c.lilac],['Plan what it would take',c.pale],
    ['Consider if there’s time',c.white],['Set aside for now',c.white]
  ];
  grid.forEach(([a,fill],i)=>{
    const col=i%2,r=Math.floor(i/2),left=x+col*w/2,top=y+r*h/2;
    box(s,left,top,w/2-1,h/2-1,fill,'Matrix quadrant');
    txt(s,a,left+18,top+34,w/2-35,43,19,{bold:true});
  });
  txt(s,'Use the research and the team’s practical knowledge to estimate where each idea belongs.',74,586,1129,62,17,{color:c.muted});
  notes(s,['The matrix helps decide what to explore first. Define impact for the specific need and effort in terms of the people, time and resources involved. Assess each idea against the same criteria. Placement is a judgement to revisit when you collect more evidence.'],[prioritiesSource]);
}

// 9. Prototype
{
  const s=page('4  PROTOTYPE','Make the idea concrete','What is the simplest version that lets someone try the part you need to learn about?');
  row(s,'Paper draft','Sketch a screen, sign or form to check whether the wording and layout make sense.',266,{labelW:255,bodyW:839});
  row(s,'Clickable mock-up','Link sample screens to see if people can find information and follow the steps.',354,{labelW:255,bodyW:839});
  row(s,'Role-play','Act out a conversation or a service to see what people need at each step.',442,{labelW:255,bodyW:839});
  strip(s,'End with something people can try and a question you want the test to answer.');
  notes(s,['Choose the format based on what the team needs to learn. A paper sketch may be enough for wording and layout. A clickable mock-up helps with navigation. A role-play can reveal gaps in a conversation or handover.'],[article,method]);
}

// 10. Test
{
  const s=page('5  TEST','See what people can do with it','Does the idea help people complete the task it was designed for?');
  row(s,'Usability test','Give people a realistic task. Watch what they do, where they pause and what they complete.',266,{labelW:251,bodyW:843});
  row(s,'Think aloud','Ask people to describe what they’re looking for and what they expect to happen next.',354,{labelW:251,bodyW:843});
  row(s,'Follow-up questions','Ask where they felt unsure and what made the task easy or difficult.',442,{labelW:251,bodyW:843});
  strip(s,'Decide what success looks like before testing. Use the same task with each person.');
  notes(s,['Watch participants who are likely to use the solution. Avoid giving hints during the task. Thinking aloud can reveal expectations, and the follow-up discussion can help explain behaviour you observed.'],[article,testingSource]);
}

// 11. Interpret a test
{
  const s=page('5  TEST','Turn observations into a decision','Review what happened before deciding what to change',{bg:c.lilac});
  row(s,'Record the result','Note who finished the task, where people got stuck and what help they needed.',268,{labelW:249,bodyW:845});
  row(s,'Look for patterns','Check whether the same issue affected several people or appeared in one situation.',355,{labelW:249,bodyW:845});
  row(s,'Choose the next move','Revise and retest, try another idea or return to the research if the need is unclear.',442,{labelW:249,bodyW:845});
  txt(s,'A small test can uncover problems. A wider rollout can show how often those problems occur.',74,608,1128,54,17,{bold:true});
  notes(s,['Tell apart what participants did, what they said and what you think explains it. When a detail seems responsible, change it and try the same task again. If test participants face a different problem altogether, spend time understanding their need before revising.'],[article,testingSource]);
}

// 12. Implement
{
  const s=page('6  IMPLEMENT','Put the solution into use','How will people get the benefit, and who will keep the solution working?');
  row(s,'Small rollout','Introduce the change in one place or to a small group and watch what happens in use.',266,{labelW:244,bodyW:850});
  row(s,'Handover checklist','Record who owns the change, what they need to do and when it should be updated.',354,{labelW:244,bodyW:850});
  row(s,'Review after launch','Track the measure you chose and ask people about problems that still get in the way.',442,{labelW:244,bodyW:850});
  strip(s,'Use what happens after launch to decide whether to expand or revise the change.');
  notes(s,['Implementation covers delivery and ongoing ownership. A small rollout can reveal barriers that a prototype cannot reproduce, such as staffing or handoffs. Define the measure before rollout and check it against feedback afterwards.'],[article]);
}

// 13. A compact example
{
  const s=page('ILLUSTRATIVE EXAMPLE','The process in one clinic example','A fictional clinic wants to help women check the fee for cervical screening before booking');
  const example=[
    ['Empathise','Ask women what they wanted to know before choosing an appointment.'],
    ['Define','Identify an unclear fee as one barrier to booking.'],
    ['Ideate','Compare a printed card, a web page update and a callback.'],
    ['Prototype','Draft a paper card that explains how to check the fee.'],
    ['Test','Watch people look for the fee instructions and revise confusing wording.'],
    ['Implement','Give reception the revised card and review whether enquiries lead to bookings.']
  ];
  example.forEach(([a,b],i)=>row(s,a,b,266+57*i,{labelW:185,bodyW:909}));
  notes(s,['This fictional example shows how the output of one phase guides the next. The clinic would first check whether its revised explanation is understood, then review bookings alongside other factors such as appointment availability.']);
}

// 14. Iteration
{
  const s=page('MOVING BETWEEN PHASES','Revisit the phase that can help','The order can change when you learn something new');
  row(s,'You missed a group','Return to Empathise and learn how that group experiences the problem.',266,{labelW:268,bodyW:826});
  row(s,'The need has changed','Return to Define and rewrite the question using the new evidence.',356,{labelW:268,bodyW:826});
  row(s,'The idea fell short','Return to Ideate for more options, or change the prototype and test it again.',446,{labelW:268,bodyW:826});
  notes(s,['Nielsen Norman Group describes the process as flexible and cyclical. A later test may reveal a mistaken assumption about the problem or simply a detail to improve. The team can return to whichever phase is most relevant.'],[article,method]);
}

// 15. Methods at a glance
{
  const s=page('SUMMARY','Activities and tools by phase','Choose the activity that helps you answer your next question',{dark:true});
  const summary=[
    ['Empathise','Interviews, observation and empathy maps'],
    ['Define','Group similar notes, map the journey and ask “How could we…?”'],
    ['Ideate','Write ideas silently, brainstorm, sketch and compare impact and effort'],
    ['Prototype','Paper drafts, clickable mock-ups and role-play'],
    ['Test','Usability tests, thinking aloud and follow-up questions'],
    ['Implement','Small rollout, handover checklist and review after launch']
  ];
  summary.forEach(([a,b],i)=>row(s,a,b,266+56*i,{labelW:195,bodyW:899,dark:true}));
  txt(s,'Further reading from Nielsen Norman Group   Design Thinking 101',74,635,1130,31,14,{color:c.lilac,name:'Further reading'});
  notes(s,[],[article,empathySource,mappingSource,prioritiesSource,testingSource]);
}

if(p.slides.items.length!==15) throw new Error('The presentation must contain exactly 15 slides');
const candidate=path.join(build,'process-candidate.pptx');
await (await PresentationFile.exportPptx(p)).save(candidate);
const candidateDir=path.join(build,'process-preview');
await fs.mkdir(candidateDir,{recursive:true});
for(const [i,s] of p.slides.items.entries()) {
  const png=await p.export({slide:s,format:'png',scale:1});
  await fs.writeFile(path.join(candidateDir,'slide-'+String(i+1).padStart(2,'0')+'.png'),new Uint8Array(await png.arrayBuffer()));
}
const result=await finalizePresentation({
  workspaceDir:dir,candidatePath:candidate,
  finalPath:path.join(dir,'output','Understanding the Design Thinking Process.pptx'),
  pythonExecutable:python,
  integrityValidatorPath:path.join(skill,'container_tools/inspect_presentation_package_integrity.py'),
  layoutValidatorPath:path.join(skill,'container_tools/inspect_presentation_layout_geometry.py'),
  layoutArgs:['--expected-slide-size-emu','12192000,6858000','--validate-bullet-geometry'],
  explicitTotalSlideCount:15,fontPolicy:{basis:'design',families:[family]},
  verifyArtifactToolImport:true,
  receiptPath:path.join(build,'process-validation.json')
});
console.log(result.finalPath ?? result);
