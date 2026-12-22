from pathlib import Path
source=Path('.slide-build/women-health.mjs').read_text()
def replace_section(i, block):
 global source
 start=source.index(f'// {i}.')
 end=source.index(f'// {i+1}.',start) if i<15 else source.index('if(p.slides.items.length',start)
 source=source[:start]+block.strip()+'\n\n'+source[end:]
source=source.replace("const style = ",'''const empathySource = 'Rachel Krause and Sarah Gibbons, Empathy Mapping, Nielsen Norman Group — https://www.nngroup.com/articles/empathy-mapping/';
const mappingSource = 'Sarah Gibbons, UX Mapping Methods Compared, Nielsen Norman Group — https://www.nngroup.com/articles/ux-mapping-cheat-sheet/';
const prioritiesSource = 'Sarah Gibbons, 5 Prioritization Methods in UX Roadmapping, Nielsen Norman Group — https://www.nngroup.com/articles/prioritization-methods/';
const testingSource = 'Kate Moran and Maria Rosala, Usability Testing 101, Nielsen Norman Group — https://www.nngroup.com/articles/usability-testing-101/';
const style = ''')
replace_section(4, r'''
// 4. Empathise activities
{
  const s=page('EMPATHISE','Research how women try to book','Use interviews and observation to understand where people get stuck');
  const items=[
    ['Interviews','Ask women who booked and women who stopped to describe their last attempt.'],
    ['Observation','With permission, watch someone use the clinic website to look for the fee.'],
    ['Empathy map','Group notes by what people say, do, think and feel. Mark any guesses to check later.']
  ];
  items.forEach(([a,b],i)=>row(s,a,b,263+88*i,{labelW:239,bodyW:855}));
  strip(s,'Example interview question: “What did you want to know before choosing a date?”');
  notes(s,['Ask about recent events. Staff can describe common questions without identifying individual callers. Get permission to take notes and leave out names and personal health details.','An empathy map organises existing research. For example, “I wanted to know the fee” goes under what someone said. Finding the phone number but missing the fee guidance goes under what they did. Record a worry as a guess unless the participant expressed it.'],[article,empathySource]);
}
'''.replace('Example interview question: “What did you want to know before choosing a date?”','Ask “What did you want to know before choosing a date?”'))
replace_section(5, r'''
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
''')
replace_section(6, r'''
// 6. Define with a framing question
{
  const s=page('DEFINE','Turn the need into a design question','Name who needs help, what they want to do and where they get stuck',{dark:true});
  label(s,'“HOW COULD WE” QUESTION',75,251,620,c.orange);
  box(s,74,290,1132,212,c.violet);
  txt(s,'How could we help women check the cost of cervical screening before they book?',107,322,1054,140,35,{color:c.paper,bold:true});
  txt(s,'Compare the question with your research. It should leave room for several solutions.',75,555,1126,72,19,{color:c.orange,bold:true});
  notes(s,['A “How could we” or “How might we” question turns a need into something the team can work on. Use the journey map to pick the moment and the interview notes to check that it matters. Reframe the question if later research points to a different obstacle.'],[article,method]);
}
''')
replace_section(7, r'''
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
''')
replace_section(8, r'''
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
''')
replace_section(9, r'''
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
''')
replace_section(10, r'''
// 10. Test activities
{
  const s=page('TEST','See whether people can use the draft','Invite people who might use the service and give everyone the same made-up task');
  row(s,'Usability test','Ask “How would you check the fee before booking?” Watch how they use the card.',263,{labelW:250,bodyW:844});
  row(s,'Think aloud','Ask them to describe what they’re looking for and what they expect to happen next.',351,{labelW:250,bodyW:844});
  row(s,'Follow-up questions','After the task, ask what “Before your visit” meant and where they were unsure.',439,{labelW:250,bodyW:844});
  strip(s,'Count how many people find the fee step and explain it without a prompt.');
  notes(s,['A usability test checks whether someone can complete a task. Thinking aloud and a short follow-up help explain why it was easy or difficult. Avoid pointing out the answer during the task. If you revise the design, repeat the same task with new people so prior exposure does not influence the result.'],[article,testingSource]);
}
''')
replace_section(12, r'''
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
''')
replace_section(15, r'''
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
''')
source=source.replace('women-health-design-candidate.pptx','methods-candidate.pptx').replace('women-health-design-preview','methods-preview').replace('women-health-design-validation.json','methods-validation.json').replace('Design Thinking for Problem Solving - Women’s Health Example.pptx','Design Thinking - Activities by Phase.pptx')
Path('.slide-build/methods.mjs').write_text(source)
