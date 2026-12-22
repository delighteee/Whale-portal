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
  s.images.add({blob:art,contentType:'image/png',alt:'Illustration of two people moving a paper sign on a model floor plan',
    fit:'cover',position:frame(685,0,595,720)});
  box(s,0,0,685,720,c.ink,'Cover text background');
  txt(s,'Design thinking\nfor problem\nsolving',70,140,595,286,53,{color:c.paper,bold:true,name:'Title'});
  txt(s,'Five steps for understanding a problem\nand testing a possible solution',74,473,570,92,21,{color:c.lilac,name:'Subtitle'});
  notes(s,['The presentation uses a fictional campus example to show how the five steps connect. The cover is an illustration.'],[method]);
}

// 2. Start with the problem
{
  const s=page('THE STARTING POINT','Why are students getting lost?','A fictional campus example used throughout this presentation');
  box(s,74,253,695,315,c.lilac);
  txt(s,'New students keep arriving late to an orientation session. Several stop at reception to ask where it is.',104,295,621,225,30,{bold:true});
  panel(s,'What the team knows','Some students have trouble finding the room on their first visit.',810,278,389,{size:19});
  panel(s,'What’s still unclear','Where do students lose their way? What information would help at that point?',810,439,389,{size:18});
  notes(s,['Design thinking is useful when people are having difficulty and the cause is unclear. Here, the late arrivals give the team a reason to look at the route from a first-time visitor’s point of view.'],[method]);
}

// 3. The five steps
{
  const s=page('THE METHOD','The five steps of design thinking','Start with the people affected. Use what you learn to choose and test a small change');
  const stages=[['Empathise','Learn what people experience.'],['Define','Name the problem to solve.'],['Ideate','Explore several possible solutions.'],['Prototype','Make a simple version to try.'],['Test','Watch people try it and improve it.']];
  stages.forEach(([a,b],i)=>{
    const x=74+229*i;
    box(s,x,266,212,4,i===4?c.orange:c.violet,'Step marker');
    txt(s,String(i+1),x,296,75,59,35,{color:c.violet,bold:true,name:'Step number'});
    txt(s,a,x,371,212,45,20,{bold:true,name:'Panel heading'});
    txt(s,b,x,423,197,105,18,{color:c.muted});
  });
  strip(s,'Return to an earlier step when you learn something that changes your understanding.');
  notes(s,['The steps give a team a place to start. A test can reveal a problem with wording, send the team back to explore more ideas, or reveal that it misunderstood the need.'],[method]);
}

// 4. Empathise
{
  const s=page('1  EMPATHISE','Find out what people experience','Ask about a specific visit and watch where first-time visitors hesitate');
  box(s,74,256,686,296,c.pale);
  const prompts=['“Where did you go after you entered?”','“What did you look for at the first turn?”','“How did you eventually find the room?”'];
  prompts.forEach((a,i)=>txt(s,a,104,293+i*73,619,58,21,{bold:true}));
  panel(s,'Who to speak with','Speak with first-time visitors who arrived on time as well as those who got lost. Include people who take different routes.',812,270,382,{size:19});
  txt(s,'Ask permission before watching or taking notes.',812,486,377,79,17,{color:c.muted,bold:true});
  strip(s,'Keep a brief record of what people said and what you saw.');
  notes(s,['Questions about a recent event usually give clearer details than asking what someone might do in the future. Observing a route helps reveal small decisions that people may forget to mention.'],[method]);
}

// 5. Evidence and interpretation
{
  const s=page('1  EMPATHISE','Separate observations from guesses','Compare what people told you with what happened as they tried to reach the room');
  const items=[
    ['What someone said','“The email said Room B12. I couldn’t see where Wing B started.”'],
    ['What the team saw','Two first-time visitors paused where the main corridor split.'],
    ['One possible reason','The room number may make sense only after visitors find the right wing.'],
    ['What to check next','Do visitors entering from the side door get stuck in the same place?']
  ];
  items.forEach(([a,b],i)=>row(s,a,b,256+81*i,{labelW:255,bodyW:839}));
  notes(s,['The quote and the observation are fictional. They suggest that the team should investigate the corridor split. If visitors enter through several routes, the same sign may not help all of them.'],[method]);
}

// 6. Define
{
  const s=page('2  DEFINE','State the problem in one question','Name who needs help, what they want to do and where they get stuck',{dark:true});
  box(s,74,255,1132,245,c.violet);
  txt(s,'How could we help first-time visitors choose the right corridor at the main entrance?',107,299,1054,170,37,{color:c.paper,bold:true});
  txt(s,'Focus on one moment. Leave room for several ways to improve it.',75,561,1126,72,20,{color:c.orange,bold:true});
  notes(s,['The team narrowed a broad concern about late arrivals to a decision visitors make at the entrance. If later observations reveal that people can reach the right wing but cannot identify the room, the team would restate the problem before trying another fix.'],[method]);
}

// 7. Ideate
{
  const s=page('3  IDEATE','Explore different ways to help','List several options before choosing one. Each should address the same moment');
  const ideas=[['A sign at the turn','Place a directional sign where the corridor splits.'],['Clearer email directions','Include a landmark and a simple route from the main entrance.'],['A welcome volunteer','Ask a volunteer near the entrance to point visitors to the correct wing.']];
  ideas.forEach(([a,b],i)=>{
    const x=74+382*i;
    box(s,x,266,340,4,c.violet,'Option marker');
    txt(s,a,x,298,336,65,21,{bold:true,name:'Panel heading'});
    txt(s,b,x,375,335,145,20,{color:c.muted});
  });
  strip(s,'Consider what each option needs to work, including people, time and access.');
  notes(s,['Different ideas reach people at different moments. The email works before arrival, the sign helps at the turn, and the volunteer can answer follow-up questions. Ideas can also be combined once the team knows what works.'],[method]);
}

// 8. Ideate and select
{
  const s=page('3  IDEATE','Pick an idea you can test soon','Consider how well it fits the problem, how easy it is to try and who can use it');
  row(s,'Does it help?','A sign at the split gives directions where visitors were seen hesitating.',260,{labelW:242,bodyW:854});
  row(s,'Can we try it soon?','A printed sign and permission to put it up are enough for a short trial.',348,{labelW:242,bodyW:854});
  row(s,'Who could miss it?','Visitors using the side door may never pass the sign.',436,{labelW:242,bodyW:854});
  strip(s,'The team chooses the sign first to see whether it helps at the main entrance.');
  notes(s,['The team selects an idea for a first test based on the evidence it already has. That choice stays open to change. The side-door route needs its own check.'],[method]);
}

// 9. Prototype
{
  const s=page('4  PROTOTYPE','Make the simplest version you can test','A prototype is a rough version people can try before you build the final solution');
  box(s,74,248,540,342,c.lilac,'Sign illustration background');
  box(s,116,294,456,233,c.white,'Temporary paper sign');
  txt(s,'Orientation',144,332,350,62,30,{bold:true});
  txt(s,'Room B12',146,404,289,70,25,{color:c.violet,bold:true});
  box(s,471,399,65,52,c.violet,'Direction arrow','rightArrow');
  panel(s,'Make it realistic enough','Print the sign at a readable size and place it just before the turn, with permission.',659,267,532,{size:20});
  panel(s,'Decide what it should show','Check whether people spot the sign and choose the correct corridor. A paper version can answer both questions.',659,436,532,{size:19});
  notes(s,['A prototype can be cardboard, a sketch, a sample message or a short role-play. Choose the form that lets people try the part of the idea you most need to understand.'],[method]);
}

// 10. Test
{
  const s=page('5  TEST','Watch people try it without help','Invite a few people who are unfamiliar with the building to try the route');
  row(s,'Give a clear task','“You’re here for orientation in Room B12. Show me where you would go.”',256,{labelW:225,bodyW:869});
  row(s,'Watch the turn','Record whether each person notices the sign and chooses the correct corridor.',343,{labelW:225,bodyW:869});
  row(s,'Ask afterward','“What helped you decide which way to go?” “Where were you unsure?”',430,{labelW:225,bodyW:869});
  strip(s,'Agree on what success looks like before the test. Here, it’s making the right turn without help.');
  notes(s,['Give everyone the same task and avoid pointing out the sign. Record what people do before asking for their opinion. If a visitor cannot complete the task, help them after you have noted where they got stuck.'],[method]);
}

// 11. Improve
{
  const s=page('5  TEST','Use the results to decide what to change','Fictional result from a first trial with five visitors',{bg:c.lilac});
  box(s,74,251,398,314,c.ink);
  txt(s,'3 of 5',102,284,334,102,62,{color:c.paper,bold:true,name:'Example result'});
  txt(s,'took the correct corridor without help.',104,413,313,108,22,{color:c.lilac});
  panel(s,'What happened','The other two passed the sign before seeing it. They stopped after the corridor split.',528,258,659,{size:19});
  panel(s,'What to change','Move the same sign to a spot people can see earlier. Use the same task with new visitors.',528,414,659,{size:19});
  txt(s,'A small test can show where an idea needs work. Keep testing with people who use different routes.',75,606,1128,58,17,{bold:true});
  notes(s,['Five visits can uncover a practical issue. They do not establish how well the sign works for all visitors. Keep the sign wording the same in the next trial so the team can learn what changing its position does.'],[method]);
}

// 12. Document
{
  const s=page('KEEPING A RECORD','Record what you tried and learned','A short record helps the team decide what to do next');
  const record=[
    ['Problem','First-time visitors hesitated at the main corridor split.'],
    ['Change tried','A temporary sign near the split pointed visitors toward Room B12.'],
    ['Result','Three of five made the correct turn without help. Two passed the sign before seeing it.'],
    ['Next decision','Test the same sign farther up the corridor, then check the side entrance.']
  ];
  record.forEach(([a,b],i)=>row(s,a,b,267+81*i,{labelW:173,bodyW:921}));
  notes(s,['Keep the date, version, number of people who tried it and the task they received. For a report, explain what the test covered and which groups or situations still need checking.'],[method]);
}

// 13. Transfer the method
{
  const s=page('COMMON APPLICATIONS','Where design thinking can help','The method is useful when a task is hard for people and the reason is unclear');
  const cases=[
    ['Digital forms','Watch where people pause, then test clearer wording for one question.'],
    ['Community events','Ask when participants can attend, then try a different time for one session.'],
    ['Health information','Ask readers what an information sheet tells them to do next. Check revised wording with new readers.']
  ];
  cases.forEach(([a,b],igs)=>row(s,a,b,262+93*igs,{labelW:240,bodyW:854}));
  notes(s,['The examples apply the same logic across services, programmes and digital products. If a change affects health information, have an appropriate reviewer check the information before sharing it.']);
}

// 14. Decide where to go next
{
  const s=page('WHEN YOU LEARN SOMETHING NEW','Which step should you return to?','Let the problem you observed guide your next move');
  row(s,'You missed a group','Listen again. Find out what happens for people who use the side entrance.',264,{labelW:280,bodyW:814});
  row(s,'The problem has shifted','Rewrite the question if visitors find the wing but still cannot find the room.',349,{labelW:280,bodyW:814});
  row(s,'The idea needs work','Change one detail, such as the sign’s position, and try the same task again.',434,{labelW:280,bodyW:814});
  notes(s,['A team can return to any step. If the sign is easy to see but people still choose the wrong direction, revisit possible solutions or try new wording. If a key group was missing, first learn how they experience the problem.'],[method]);
}

// 15. Summary
{
  const s=page('SUMMARY','Design thinking in practice','The method follows what people experience and what your tests show',{dark:true});
  const summary=[
    ['Empathise','Learn how people experience the problem.'],
    ['Define','State one need clearly.'],
    ['Ideate','Compare ways to meet it.'],
    ['Prototype','Make a simple version people can try.'],
    ['Test','Observe what happens and decide what to change.']
  ];
  summary.forEach(([a,b],i)=>row(s,a,b,266+70*i,{labelW:195,bodyW:899,dark:true}));
  notes(s,[],[method]);
}
if(p.slides.items.length!==15) throw new Error('The presentation must contain exactly 15 slides');
const candidate=path.join(build,'design-thinking-reviewed-candidate.pptx');
await (await PresentationFile.exportPptx(p)).save(candidate);
const candidateDir=path.join(build,'design-thinking-preview');
await fs.mkdir(candidateDir,{recursive:true});
for(const [i,s] of p.slides.items.entries()) {
  const png=await p.export({slide:s,format:'png',scale:1});
  await fs.writeFile(path.join(candidateDir,'slide-'+String(i+1).padStart(2,'0')+'.png'),new Uint8Array(await png.arrayBuffer()));
}
const result=await finalizePresentation({
  workspaceDir:dir,candidatePath:candidate,
  finalPath:path.join(dir,'output','Design Thinking for Problem Solving.pptx'),
  pythonExecutable:python,
  integrityValidatorPath:path.join(skill,'container_tools/inspect_presentation_package_integrity.py'),
  layoutValidatorPath:path.join(skill,'container_tools/inspect_presentation_layout_geometry.py'),
  layoutArgs:['--expected-slide-size-emu','12192000,6858000','--validate-bullet-geometry'],
  explicitTotalSlideCount:15,fontPolicy:{basis:'design',families:[family]},
  verifyArtifactToolImport:true,
  receiptPath:path.join(build,'design-thinking-validation.json')
});
console.log(result.finalPath ?? result);
