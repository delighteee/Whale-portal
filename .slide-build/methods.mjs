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

// 4. Empathise activities
{
  const s=page('EMPATHISE','Research how women try to book','Use interviews and observation to understand where people get stuck');
  const items=[
    ['Interviews','Ask women who booked and women who stopped to describe their last attempt.'],
    ['Observation','With permission, watch someone use the clinic website to look for the fee.'],
    ['Empathy map','Group notes by what people say, do, think and feel. Mark any guesses to check later.']
  ];
  items.forEach(([a,b],i)=>row(s,a,b,263+88*i,{labelW:239,bodyW:855}));
  strip(s,'Ask “What did you want to know before choosing a date?”');
  notes(s,['Ask about recent events. Staff can describe common questions without identifying individual callers. Get permission to take notes and leave out names and personal health details.','An empathy map organises existing research. For example, “I wanted to know the fee” goes under what someone said. Finding the phone number but missing the fee guidance goes under what they did. Record a worry as a guess unless the participant expressed it.'],[article,empathySource]);
}

// 5. Define with patterns and a journey map
{
  const s=page('DEFINE','Find the step that needs attention','Group similar research notes, then draw the steps people take to book');
  const steps=[
    ['Find the clinic','Women find the clinic website and its contact details.'],
    ['Check the fee','Two people cannot find how to check the cost before booking.'],
    ['Book a time','Some ask about the fee before they choose a date.']
  ];
  label(s,'BOOKING JOURNEY MAP',74,247,467);
  steps.forEach(([a,b],i)=>{
    const x=74+382*i;
    box(s,x,287,340,4,i===1?c.orange:c.violet,'Journey marker');
    txt(s,a,x,319,335,42,22,{bold:true,name:'Panel heading'});
    txt(s,b,x,373,332,133,19,{color:c.muted});
  });
  strip(s,'In this fictional example, checking the fee is the step to investigate first.');
  notes(s,['Group notes on related concerns, such as fees, appointment times and location. This is often called affinity mapping. Label each group in plain words and keep examples that challenge the pattern.','A journey map shows the experience in order. Write down the action and what makes it hard at each step. The team uses this example map to pinpoint where to focus.'],[article,mappingSource]);
}

// 6. Define with a framing question
{
  const s=page('DEFINE','Turn the need into a design question','Name who needs help, what they want to do and where they get stuck',{dark:true});
  label(s,'“HOW COULD WE” QUESTION',75,251,620,c.orange);
  box(s,74,290,1132,212,c.violet);
  txt(s,'How could we help women check the cost of cervical screening before they book?',107,322,1054,140,35,{color:c.paper,bold:true});
  txt(s,'Compare the question with your research. It should leave room for several solutions.',75,555,1126,72,19,{color:c.orange,bold:true});
  notes(s,['A “How could we” or “How might we” question turns a need into something the team can work on. Use the journey map to pick the moment and the interview notes to check that it matters. Reframe the question if later research points to a different obstacle.'],[article,method]);
}

// 7. Ideate activities
{
  const s=page('IDEATE','Generate ideas before judging them','Start with the same need. Try different ways to get ideas onto the table');
  const ideas=[
    ['Silent idea writing','Write ideas on your own so everyone contributes. One idea could be an information card.'],
    ['Group brainstorming','Share ideas and build on them. A web page might also explain how to request a callback.'],
    ['Quick sketching','Draw what people would see or hear. Sketch the booking page or write the first lines of a phone script.']
  ];
  ideas.forEach(([a,b],i)=>{
    const x=74+382*i;
    box(s,x,266,340,4,c.violet,'Activity marker');
    txt(s,a,x,298,336,64,20,{bold:true,name:'Panel heading'});
    txt(s,b,x,368,335,145,19,{color:c.muted});
  });
  strip(s,'Compare the ideas after you’ve had a chance to generate a range of options.');
  notes(s,['Silent idea writing is also called brainwriting. It gives everyone time to think before the group discussion. Combine related ideas and keep some options that use different channels.'],[article,method]);
}

// 8. Compare impact and effort
{
  const s=page('IDEATE','Compare impact and effort','Estimate how much each idea might help and what it would take to try');
  const x=264, y=303, w=567, h=234;
  box(s,x,y,w/2,h/2,c.lilac,'Higher impact, lower effort');
  box(s,x+w/2,y,w/2,h/2,c.pale,'Higher impact, higher effort');
  box(s,x,y+h/2,w/2,h/2,c.white,'Lower impact, lower effort');
  box(s,x+w/2,y+h/2,w/2,h/2,c.white,'Lower impact, higher effort');
  box(s,x+w/2,y,1,h,c.line,'Vertical divider');
  box(s,x,y+h/2,w,1,c.line,'Horizontal divider');
  txt(s,'Lower effort',x,267,240,35,16,{bold:true});
  txt(s,'Higher effort',x+w/2+15,267,255,35,16,{bold:true});
  txt(s,'Higher impact',76,y+37,177,49,16,{bold:true});
  txt(s,'Lower impact',76,y+153,177,49,16,{bold:true});
  txt(s,'Printed card',x+17,y+39,238,45,18,{bold:true});
  txt(s,'Booking page update',x+w/2+16,y+39,267,45,17,{bold:true});
  txt(s,'Private callback',x+w/2+16,y+154,255,45,18,{bold:true});
  txt(s,'Why start with a card?',869,301,326,53,20,{bold:true,name:'Panel heading'});
  txt(s,'Staff can test the wording on paper before changing the booking page or adding a callback service.',869,366,320,161,18,{color:c.muted});
  txt(s,'The clinic’s placements are estimates. Check them with staff and the people who would use the service.',74,591,1126,62,17,{color:c.muted});
  notes(s,['This is an impact–effort matrix. For this example the clinic estimates impact on making the fee easy to check and effort to try each idea. A callback can help some people but requires staff time and may reach fewer people. The result depends on how the team defines impact and what its evidence says.'],[article,prioritiesSource]);
}

// 9. Prototype activities
{
  const s=page('PROTOTYPE','Make a rough version people can try','Choose a format that matches what you need to learn');
  box(s,74,251,547,346,c.lilac,'Card illustration background');
  box(s,117,283,461,281,c.white,'Draft appointment card');
  label(s,'EXAMPLE PAPER PROTOTYPE',145,306,399);
  txt(s,'Cervical screening',145,339,405,52,25,{bold:true});
  txt(s,'Before your visit',145,399,407,31,17,{color:c.violet,bold:true});
  txt(s,'Ask reception about the fee.\nCall reception for available times.',145,435,402,89,18);
  const formats=[
    ['Paper draft','Print a card to see whether the wording makes sense.'],
    ['Clickable mock-up','Link sample screens to see if people find the fee information online.'],
    ['Role-play','Act out a call to see if the script makes the next step clear.']
  ];
  formats.forEach(([a,b],i)=>{
    txt(s,a,669,264+109*i,520,34,19,{bold:true,name:'Panel heading'});
    txt(s,b,669,304+109*i,520,65,17,{color:c.muted});
  });
  notes(s,['A prototype only needs to work well enough for the activity you want to test. In this example, the paper version lets people react to the words and their order. Ask staff to confirm the clinic’s actual booking process before using any material in the live service.'],[article,method]);
}

// 10. Test activities
{
  const s=page('TEST','See whether people can use the draft','Invite people who might use the service and give everyone the same made-up task');
  row(s,'Usability test','Ask “How would you check the fee before booking?” Watch how they use the card.',263,{labelW:250,bodyW:844});
  row(s,'Think aloud','Ask them to describe what they’re looking for and what they expect to happen next.',351,{labelW:250,bodyW:844});
  row(s,'Follow-up questions','After the task, ask what “Before your visit” meant and where they were unsure.',439,{labelW:250,bodyW:844});
  strip(s,'Count how many people find the fee step and explain it without a prompt.');
  notes(s,['A usability test checks whether someone can complete a task. Thinking aloud and a short follow-up help explain why it was easy or difficult. Avoid pointing out the answer during the task. If you revise the design, repeat the same task with new people so prior exposure does not influence the result.'],[article,testingSource]);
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

// 12. Implement activities
{
  const s=page('IMPLEMENT','Put the change into everyday use','Introduce the revised card once people can use it to explain the next step');
  const items=[
    ['Small rollout','Try the card at one reception desk before adding the wording to the phone script.'],
    ['Handover checklist','Give staff the approved wording and name who will keep the fee details current.'],
    ['Review after launch','Set a date to check repeat fee questions and hear where callers still get stuck.']
  ];
  items.forEach(([a,b],i)=>row(s,a,b,266+91*i,{labelW:244,bodyW:850}));
  strip(s,'Use feedback from the rollout to decide what to keep, change or try next.');
  notes(s,['A small rollout is sometimes called a pilot. A handover checklist can specify where materials go, which old copies to remove and who can update them. Set a review date before launch so the team has a chance to respond.'],[article]);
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
const candidate=path.join(build,'methods-candidate.pptx');
await (await PresentationFile.exportPptx(p)).save(candidate);
const candidateDir=path.join(build,'methods-preview');
await fs.mkdir(candidateDir,{recursive:true});
for(const [i,s] of p.slides.items.entries()) {
  const png=await p.export({slide:s,format:'png',scale:1});
  await fs.writeFile(path.join(candidateDir,'slide-'+String(i+1).padStart(2,'0')+'.png'),new Uint8Array(await png.arrayBuffer()));
}
const result=await finalizePresentation({
  workspaceDir:dir,candidatePath:candidate,
  finalPath:path.join(dir,'output','Design Thinking - Activities by Phase.pptx'),
  pythonExecutable:python,
  integrityValidatorPath:path.join(skill,'container_tools/inspect_presentation_package_integrity.py'),
  layoutValidatorPath:path.join(skill,'container_tools/inspect_presentation_layout_geometry.py'),
  layoutArgs:['--expected-slide-size-emu','12192000,6858000','--validate-bullet-geometry'],
  explicitTotalSlideCount:15,fontPolicy:{basis:'design',families:[family]},
  verifyArtifactToolImport:true,
  receiptPath:path.join(build,'methods-validation.json')
});
console.log(result.finalPath ?? result);
