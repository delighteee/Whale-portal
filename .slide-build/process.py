from pathlib import Path
s=Path('.slide-build/methods.mjs').read_text()
def section(i, block):
 global s
 a=s.index(f'// {i}.')
 b=s.index(f'// {i+1}.',a)
 s=s[:a]+block.strip()+'\n\n'+s[b:]
s=s.replace("women-health-cover.png","general-cover.png")
s=s.replace("Illustration of two women looking at a card at a clinic reception desk","Illustration of two people testing a small sign on a model floor plan")
s=s.replace("From understanding a need to putting\\na solution into use","What happens in each phase and\\nhow it guides the next decision")
s=s.replace('The presentation uses a fictional example about booking cervical screening to explain a method that can be applied to many kinds of problems. The cover is an illustration.','Introduce design thinking as a way to understand an uncertain problem before investing in a solution. The cover is an illustration.')
section(2,r'''
// 2. Define design thinking
{
  const s=page('THE APPROACH','What is design thinking?','Use it when people face a problem and you’re still learning what would help');
  box(s,74,253,688,315,c.lilac);
  txt(s,'Design thinking uses evidence from people’s experiences to understand a problem and test ways to solve it.',104,293,615,222,29,{bold:true});
  panel(s,'Start with people','Find out what people are trying to do and what makes it hard.',808,271,386,{size:19});
  panel(s,'Learn by trying','Make a small version of an idea and see how people use it. Let the result guide what you do next.',808,429,386,{size:19});
  notes(s,['The approach combines research and experimentation. It helps teams work through two uncertainties: whether they have understood the right problem and whether a proposed change helps. A product, service or everyday process can all be subjects of design thinking.'],[article]);
}
''')
section(4,r'''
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
''')
section(5,r'''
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
''')
section(6,r'''
// 6. Define
{
  const s=page('2  DEFINE','Choose the problem to work on','Which need is supported by evidence and specific enough to address?');
  row(s,'Group similar notes','Put related observations together. Name the pattern and check where it differs.',266,{labelW:254,bodyW:840});
  row(s,'Map the journey','Write the steps people take in order. Mark where a need goes unmet.',354,{labelW:254,bodyW:840});
  row(s,'Frame the question','Ask “How could we help [people] do [task] when [obstacle] gets in the way?”',442,{labelW:254,bodyW:840});
  strip(s,'End with one question that leaves room for several possible solutions.');
  notes(s,['Grouping notes is also called affinity mapping. A journey map helps locate a need in time. A focused problem question names the group, the goal and the obstacle. Check it against the research before exploring solutions.'],[article,mappingSource,method]);
}
''')
section(7,r'''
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
''')
section(8,r'''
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
''')
section(9,r'''
// 9. Prototype
{
  const s=page('4  PROTOTYPE','Make the idea concrete','What is the simplest version that lets someone try the part you need to learn about?');
  row(s,'Paper draft','Sketch a screen, sign or form to check whether the wording and layout make sense.',266,{labelW:255,bodyW:839});
  row(s,'Clickable mock-up','Link sample screens to see if people can find information and follow the steps.',354,{labelW:255,bodyW:839});
  row(s,'Role-play','Act out a conversation or a service to see what people need at each step.',442,{labelW:255,bodyW:839});
  strip(s,'End with something people can try and a question you want the test to answer.');
  notes(s,['Choose the format based on what the team needs to learn. A paper sketch may be enough for wording and layout. A clickable mock-up helps with navigation. A role-play can reveal gaps in a conversation or handover.'],[article,method]);
}
''')
section(10,r'''
// 10. Test
{
  const s=page('5  TEST','See what people can do with it','Does the idea help people complete the task it was designed for?');
  row(s,'Usability test','Give people a realistic task. Watch what they do, where they pause and what they complete.',266,{labelW:251,bodyW:843});
  row(s,'Think aloud','Ask people to describe what they’re looking for and what they expect to happen next.',354,{labelW:251,bodyW:843});
  row(s,'Follow-up questions','Ask where they felt unsure and what made the task easy or difficult.',442,{labelW:251,bodyW:843});
  strip(s,'Decide what success looks like before testing. Use the same task with each person.');
  notes(s,['Watch participants who are likely to use the solution. Avoid giving hints during the task. Thinking aloud can reveal expectations, and the follow-up discussion can help explain behaviour you observed.'],[article,testingSource]);
}
''')
section(11,r'''
// 11. Interpret a test
{
  const s=page('5  TEST','Turn observations into a decision','Review what happened before deciding what to change',{bg:c.lilac});
  row(s,'Record the result','Note who finished the task, where people got stuck and what help they needed.',268,{labelW:249,bodyW:845});
  row(s,'Look for patterns','Check whether the same issue affected several people or appeared in one situation.',355,{labelW:249,bodyW:845});
  row(s,'Choose the next move','Revise and retest, try another idea or return to the research if the need is unclear.',442,{labelW:249,bodyW:845});
  txt(s,'A small test can uncover problems. A wider rollout can show how often those problems occur.',74,608,1128,54,17,{bold:true});
  notes(s,['Tell apart what participants did, what they said and what you think explains it. When a detail seems responsible, change it and try the same task again. If test participants face a different problem altogether, spend time understanding their need before revising.'],[article,testingSource]);
}
''')
section(12,r'''
// 12. Implement
{
  const s=page('6  IMPLEMENT','Put the solution into use','How will people get the benefit, and who will keep the solution working?');
  row(s,'Small rollout','Introduce the change in one place or to a small group and watch what happens in use.',266,{labelW:244,bodyW:850});
  row(s,'Handover checklist','Record who owns the change, what they need to do and when it should be updated.',354,{labelW:244,bodyW:850});
  row(s,'Review after launch','Track the measure you chose and ask people about problems that still get in the way.',442,{labelW:244,bodyW:850});
  strip(s,'Use what happens after launch to decide whether to expand or revise the change.');
  notes(s,['Implementation covers delivery and ongoing ownership. A small rollout can reveal barriers that a prototype cannot reproduce, such as staffing or handoffs. Define the measure before rollout and check it against feedback afterwards.'],[article]);
}
''')
section(13,r'''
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
''')
section(14,r'''
// 14. Iteration
{
  const s=page('MOVING BETWEEN PHASES','Revisit the phase that can help','The order can change when you learn something new');
  row(s,'You missed a group','Return to Empathise and learn how that group experiences the problem.',266,{labelW:268,bodyW:826});
  row(s,'The need has changed','Return to Define and rewrite the question using the new evidence.',356,{labelW:268,bodyW:826});
  row(s,'The idea fell short','Return to Ideate for more options, or change the prototype and test it again.',446,{labelW:268,bodyW:826});
  notes(s,['Nielsen Norman Group describes the process as flexible and cyclical. A later test may reveal a mistaken assumption about the problem or simply a detail to improve. The team can return to whichever phase is most relevant.'],[article,method]);
}
''')
s=s.replace('methods-candidate.pptx','process-candidate.pptx').replace('methods-preview','process-preview').replace('methods-validation.json','process-validation.json').replace('Design Thinking - Activities by Phase.pptx','Understanding the Design Thinking Process.pptx')
Path('.slide-build/process.mjs').write_text(s)
