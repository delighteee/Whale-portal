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
  const art=await fs.readFile(path.join(build,'women-health-cover.png'));
  s.images.add({blob:art,contentType:'image/png',alt:'Illustration of two women looking at a card at a clinic reception desk',
    fit:'cover',position:frame(685,0,595,720)});
  box(s,0,0,685,720,c.ink,'Cover text background');
  txt(s,'Design thinking\nfor problem\nsolving',70,140,595,286,53,{color:c.paper,bold:true,name:'Title'});
  txt(s,'From understanding a need to putting\na solution into use',74,473,570,92,21,{color:c.lilac,name:'Subtitle'});
  notes(s,['The presentation uses a fictional example about booking cervical screening to explain a method that can be applied to many kinds of problems. The cover is an illustration.'],[article,method]);
}

// 2. Start with the problem
{
  const s=page('THE STARTING POINT','Where does booking break down?','A fictional community clinic wants to make cervical screening appointments easier to arrange');
  box(s,74,253,695,315,c.lilac);
  txt(s,'Women call the clinic about screening, but some end the call without booking.',104,305,621,205,30,{bold:true});
  panel(s,'What the clinic knows','Some callers ask how much the visit costs or what they need to do to book.',810,270,389,{size:19});
  panel(s,'What’s still unclear','Is key information hard to find? Are suitable appointments unavailable? Something else may be getting in the way.',810,418,389,{size:18});
  notes(s,['The case is invented. A call that ends without a booking is a signal to investigate. Possible reasons include timing, transport, cost, confusion and a preference to ask questions privately.'],[article]);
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
  const s=page('EMPATHISE','Learn how women try to book','Ask people to describe a recent attempt and show where they looked for information');
  box(s,74,256,686,296,c.pale);
  const prompts=['“Where did you first look for information?”','“What did you want to know before booking?”','“What happened when you tried to book?”'];
  prompts.forEach((a,i)=>txt(s,a,104,293+i*73,619,58,21,{bold:true}));
  panel(s,'Who to speak with','Include women who booked and women who stopped. Ask reception staff what questions come up most often.',812,270,382,{size:19});
  txt(s,'Ask permission to take notes. Skip names and personal health details.',812,466,377,79,17,{color:c.muted,bold:true});
  strip(s,'Record what people said and what you saw them do.');
  notes(s,['With permission, ask participants to show the public information they used. Keep the conversation about booking logistics. People can skip any question, and staff can describe common questions without talking about individual callers.'],[article]);
}

// 5. Evidence and interpretation
{
  const s=page('EMPATHISE','Look for a pattern in the evidence','These fictional notes suggest what the team should investigate next');
  const items=[
    ['What someone said','“I wanted to know the fee before I picked a date.”'],
    ['What the team saw','Two people found the clinic’s contact details but could not find how to check the fee.'],
    ['One possible reason','Some women pause because the cost is unclear before booking.'],
    ['What to check next','Find out whether clearer fee information helps, and whether other barriers remain.']
  ];
  items.forEach(([a,b],i)=>row(s,a,b,263+81*i,{labelW:255,bodyW:839}));
  notes(s,['Put notes about the same obstacle together and look for cases that differ. Unclear pricing can be one barrier while work hours or available appointments may explain other decisions.'],[article]);
}

// 6. Define
{
  const s=page('DEFINE','Choose one problem to solve','Name who needs help, what they want to do and where they get stuck',{dark:true});
  box(s,74,255,1132,245,c.violet);
  txt(s,'How could we help women check the cost of cervical screening before they book?',107,299,1054,170,37,{color:c.paper,bold:true});
  txt(s,'A clear question leaves room for several solutions.',75,561,1126,72,20,{color:c.orange,bold:true});
  notes(s,['The team chooses one difficulty it observed: checking the cost early enough to make a decision. Its question allows different kinds of solutions, including clearer written information or a change to how staff answer calls.'],[article]);
}

// 7. Ideate
{
  const s=page('IDEATE','Generate options before choosing','Sketch a few ways to help people check the fee before booking');
  const ideas=[
    ['Printed information card','Give reception a short card showing how to check the fee and request an appointment.'],
    ['Updated booking page','Put the fee enquiry and booking steps together where visitors already look online.'],
    ['A private callback','Let callers request a callback to ask about costs at a time that suits them.']
  ];
  ideas.forEach(([a,b],i)=>{
    const x=74+382*i;
    box(s,x,266,340,4,c.violet,'Option marker');
    txt(s,a,x,298,336,64,20,{bold:true,name:'Panel heading'});
    txt(s,b,x,369,335,145,19,{color:c.muted});
  });
  strip(s,'Build on each other’s ideas. A card could also explain how to request a callback.');
  notes(s,['Sketch different ways to meet the same need, then combine useful parts. A print option and an online option may reach different people. A private conversation may be valuable if someone needs a specific answer.'],[article]);
}

// 8. Select
{
  const s=page('IDEATE','Choose an idea for a first test','Compare how each idea helps, what it takes to try and whom it can reach');
  row(s,'Does it help?','A card can put the steps for checking the fee and booking in one place.',260,{labelW:250,bodyW:845});
  row(s,'Can we try it soon?','Staff can check the wording and test a draft with a few people.',348,{labelW:250,bodyW:845});
  row(s,'Who could miss it?','A card at reception may miss people who contact the clinic by phone or online.',436,{labelW:250,bodyW:845});
  strip(s,'The team starts with a paper card to see whether the steps make sense.');
  notes(s,['The first test checks whether the information is understandable. If the wording works, the clinic can test whether the same information is easy to find by phone or online.'],[article]);
}

// 9. Prototype
{
  const s=page('PROTOTYPE','Make a rough version people can try','The clinic prints a draft card before making changes to its booking service');
  box(s,74,251,547,346,c.lilac,'Card illustration background');
  box(s,117,283,461,281,c.white,'Draft appointment card');
  label(s,'EXAMPLE CARD',145,306,399);
  txt(s,'Cervical screening',145,339,405,52,25,{bold:true});
  txt(s,'Before your visit',145,399,407,31,17,{color:c.violet,bold:true});
  txt(s,'Ask reception about the fee.\nCall reception for available times.',145,435,402,89,18);
  panel(s,'Keep it small','Use paper, a sample webpage or a short phone script depending on what you need to learn.',669,272,520,{size:20});
  panel(s,'Check the details','Ask clinic staff to confirm the wording and booking steps before using the card with patients.',669,437,520,{size:19});
  notes(s,['The card is a fictional example. It shows just enough information to test if the order of the steps makes sense. A real card should use the clinic’s approved booking process and a verified way to check current fees.'],[article]);
}

// 10. Test
{
  const s=page('TEST','Watch someone use the card','Invite people who might use the booking service to try a made-up task');
  row(s,'Give a task','“You want to know the fee before choosing a date. What would you do?”',261,{labelW:225,bodyW:869});
  row(s,'Watch quietly','Can they find how to ask about the fee and explain what they’d do next?',350,{labelW:225,bodyW:869});
  row(s,'Ask afterward','“What did ‘Before your visit’ mean to you?” “What was hard to find?”',439,{labelW:225,bodyW:869});
  strip(s,'Record who can explain how to check the fee before booking without a prompt.');
  notes(s,['Use the same prompt with each participant without pointing to a section of the card. Record where people look first and how they explain the next step. Keep the task hypothetical to avoid collecting health information.'],[article]);
}

// 11. Improve
{
  const s=page('TEST','Revise what confused people','Fictional result from a first test with six people',{bg:c.lilac});
  box(s,74,251,398,314,c.ink);
  txt(s,'4 of 6',102,284,334,102,62,{color:c.paper,bold:true,name:'Example result'});
  txt(s,'found how to check the fee before booking.',104,413,313,108,22,{color:c.lilac});
  panel(s,'Where people got stuck','Two people read “Before your visit” as instructions for after booking.',528,258,659,{size:19});
  panel(s,'What to change','Replace the heading with “Check the fee before you book”. Test the same task with new people.',528,414,659,{size:19});
  txt(s,'This test checks whether the instructions make sense. Track bookings after the change goes live.',75,606,1128,58,17,{bold:true});
  notes(s,['The small test illustrates a wording problem. It cannot establish whether clearer wording increases bookings. The team can first retest comprehension and then monitor the live service.'],[article]);
}

// 12. Implement
{
  const s=page('IMPLEMENT','Put the change into everyday use','Once people understand the revised instructions, plan how staff will use and maintain them');
  const items=[
    ['Choose an owner','Ask a clinic staff member to keep the fee enquiry and booking instructions up to date.'],
    ['Start small','Use the card at reception first and add the same wording to the phone script.'],
    ['Check after launch','Review repeat fee questions and ask staff where callers still get stuck.']
  ];
  items.forEach(([a,b],i)=>row(s,a,b,266+91*i,{labelW:244,bodyW:850}));
  strip(s,'If booking still feels difficult, find out where people pause before making another change.');
  notes(s,['Implementation means making a tested idea part of the actual service. The clinic can replace old materials and train staff on the revised wording. Monitor early use and adjust when fees, hours or booking arrangements change.'],[article]);
}

// 13. Track
{
  const s=page('AFTER LAUNCH','Check whether booking gets easier','Choose measures before introducing the new information');
  row(s,'Check understanding','Ask a few people to explain how to check the fee and request a time.',266,{labelW:245,bodyW:849});
  row(s,'Track the booking step','Compare how many enquiries lead to bookings before and after the change.',358,{labelW:245,bodyW:849});
  row(s,'Look for other causes','Record changes in appointment availability or fees that could affect the counts.',450,{labelW:245,bodyW:849});
  notes(s,['Record both the number of enquiries and the number leading to bookings, using comparable periods. A change in the figures could reflect factors such as availability. Reviewing what people say alongside the counts can help explain what changed.'],[article]);
}

// 14. Revisit
{
  const s=page('WHEN NEW EVIDENCE APPEARS','Which stage should you revisit?','What people struggle with tells you where to return');
  row(s,'Listen again','If the card misses callers, learn how they look for fee information by phone.',266,{labelW:220,bodyW:874});
  row(s,'Restate the need','If people understand the fee but available times don’t suit them, look at appointment times.',356,{labelW:220,bodyW:874});
  row(s,'Revise and retest','If the heading is hard to find, change its position and repeat the same task.',446,{labelW:220,bodyW:874});
  notes(s,['Nielsen Norman Group describes the stages as flexible. The same team may go back to understanding the problem, or may need only to revise and test one part of a draft.'],[article]);
}

// 15. Summary
{
  const s=page('SUMMARY','Design thinking in practice','Use evidence from the people affected to decide what to do next',{dark:true});
  const summary=[
    ['Empathise','Learn where and why people get stuck.'],
    ['Define','Choose one need to address.'],
    ['Ideate','Compare different ways to help.'],
    ['Prototype','Make a version simple enough to change.'],
    ['Test','See what people can do with it.'],
    ['Implement','Put the change into use and keep checking how it works.']
  ];
  summary.forEach(([a,b],i)=>row(s,a,b,260+56*i,{labelW:195,bodyW:899,dark:true}));
  txt(s,'Further reading from Nielsen Norman Group   Design Thinking 101',74,635,1130,31,14,{color:c.lilac,name:'Further reading'});
  notes(s,[],[article,method]);
}
if(p.slides.items.length!==15) throw new Error('The presentation must contain exactly 15 slides');
const candidate=path.join(build,'women-health-design-candidate.pptx');
await (await PresentationFile.exportPptx(p)).save(candidate);
const candidateDir=path.join(build,'women-health-design-preview');
await fs.mkdir(candidateDir,{recursive:true});
for(const [i,s] of p.slides.items.entries()) {
  const png=await p.export({slide:s,format:'png',scale:1});
  await fs.writeFile(path.join(candidateDir,'slide-'+String(i+1).padStart(2,'0')+'.png'),new Uint8Array(await png.arrayBuffer()));
}
const result=await finalizePresentation({
  workspaceDir:dir,candidatePath:candidate,
  finalPath:path.join(dir,'output','Design Thinking for Problem Solving - Women’s Health Example.pptx'),
  pythonExecutable:python,
  integrityValidatorPath:path.join(skill,'container_tools/inspect_presentation_package_integrity.py'),
  layoutValidatorPath:path.join(skill,'container_tools/inspect_presentation_layout_geometry.py'),
  layoutArgs:['--expected-slide-size-emu','12192000,6858000','--validate-bullet-geometry'],
  explicitTotalSlideCount:15,fontPolicy:{basis:'design',families:[family]},
  verifyArtifactToolImport:true,
  receiptPath:path.join(build,'women-health-design-validation.json')
});
console.log(result.finalPath ?? result);
