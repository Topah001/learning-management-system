(function (root) {
  'use strict';

  const courses = [
    {
      id: 'web-basics',
      title: 'Web design foundations',
      subject: 'Design and technology',
      summary: 'Build the structure, style and layout of a simple web page, and check that it works for everyone.',
      minutes: 30,
      color: '#F26B3A',
      ink: '#1d1410',
      art: '<svg viewBox="0 0 200 150" aria-hidden="true" focusable="false"><rect x="26" y="26" width="148" height="104" rx="4" fill="#ffffff"/><rect x="26" y="26" width="148" height="18" fill="#1d1410"/><circle cx="36" cy="35" r="3.5" fill="#F26B3A"/><circle cx="47" cy="35" r="3.5" fill="#F2B705"/><circle cx="58" cy="35" r="3.5" fill="#ffffff"/><rect x="40" y="56" width="92" height="14" fill="#1d1410"/><rect x="40" y="78" width="120" height="6" fill="#F26B3A"/><rect x="40" y="90" width="104" height="6" fill="#d8cfc4"/><rect x="40" y="102" width="118" height="6" fill="#d8cfc4"/><rect x="40" y="113" width="48" height="9" fill="#1d1410"/></svg>',
      lessons: [
        {
          id: 'html',
          title: 'The bones of a web page',
          explain: [
            'HTML (HyperText Markup Language) gives a page its structure. Headings, paragraphs, lists, links and images are each marked with a tag, such as <h1> or <p>. The browser reads those tags and builds the page you see.',
            'Meaning matters as well as looks. A real heading tells screen readers and search tools what the main topic is, even if you later change how big it appears.'
          ],
          example: 'The tags <h1>Campus bike repair</h1> followed by <p>Open weekdays, 8 to 5.</p> give one large title and one short paragraph. Each tag says what its content is.',
          exercise: {
            type: 'pick',
            prompt: 'Which tag marks the main heading of a page?',
            options: ['<p>', '<h1>', '<b>'],
            answer: 1,
            explain: '<h1> is the top-level heading. <p> marks a paragraph, and <b> only makes text bold without saying it is a heading.'
          },
          keyPoint: 'Use one h1 for the page title, then h2 for the sections under it.',
          cards: [
            { front: 'What does HTML describe?', back: 'The structure and meaning of the content on a page.' },
            { front: 'Which tag marks the main heading of a page?', back: '<h1>' }
          ]
        },
        {
          id: 'css',
          title: 'A little style goes a long way',
          explain: [
            'CSS (Cascading Style Sheets) controls how the page looks: colour, type size, spacing and where things sit. A rule picks out elements with a selector, then sets one or more properties and values.',
            'Keep the look in one stylesheet instead of repeating it on every element. When two rules clash, the more specific one usually wins.'
          ],
          example: 'The rule h1 { color: #1d4ed8; } turns every top-level heading on the page blue. Change the value and every h1 changes with it.',
          exercise: {
            type: 'tryit',
            prompt: 'Add a rule that sets font-size on the p selector, so the paragraph gets bigger.',
            starter: '<style>\n  body { font-family: sans-serif; }\n</style>\n<h1>Study notes</h1>\n<p>Make this paragraph larger.</p>',
            check: 'p\\s*\\{[^}]*font-size\\s*:',
            solution: 'p { font-size: 22px; }',
            explain: 'A rule is a selector followed by declarations in braces. The selector p targets every paragraph on the page.'
          },
          keyPoint: 'Style with rules that target elements, not with one-off changes on each element.',
          cards: [
            { front: 'What does CSS control?', back: 'How a page looks: colour, type, spacing and layout.' },
            { front: 'What are the two parts of a CSS rule?', back: 'A selector, and declarations inside braces.' }
          ]
        },
        {
          id: 'layout',
          title: 'Layout that fits a small screen',
          explain: [
            'Many people read on a phone, so a layout has to work at narrow widths. Use widths that can shrink, such as max-width and percentages, instead of fixed pixel widths that force sideways scrolling.',
            'CSS grid and flexbox let content wrap onto new rows when the screen is narrow.'
          ],
          example: '.cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr)); } fits as many columns as the screen allows, then stacks them on a phone.',
          exercise: {
            type: 'order',
            prompt: 'Put these steps in order for checking a page on a small screen.',
            items: [
              'Open the page on a phone or a narrow browser window',
              'Scroll sideways and note anything cut off',
              'Make fixed widths flexible or let the content wrap',
              'Check again at the same narrow width'
            ],
            explain: 'Look at the problem first, fix it, then check again at the same width.'
          },
          keyPoint: 'Design for the smallest screen first, then add space for larger ones.',
          cards: [
            { front: 'Why avoid fixed pixel widths for content?', back: 'They can force sideways scrolling on a small screen.' },
            { front: 'What does auto-fit with minmax do in a grid?', back: 'It fits as many columns as the width allows, each at least the minimum size.' }
          ]
        },
        {
          id: 'accessible',
          title: 'Make it usable for everyone',
          explain: [
            'Accessible pages work for people who use a keyboard, a screen reader, or who need high contrast. Describe images with alt text, label every form field, and use real buttons and links.',
            'A real button can be reached with the Tab key and activated with Enter. A styled box does neither unless you add a lot of extra code.'
          ],
          example: '<img src="sneakers.jpg" alt="Blue running shoes on a shelf"> gives a screen reader something useful to say. A purely decorative image can use alt="" so it is skipped.',
          exercise: {
            type: 'pick',
            prompt: 'Which alt text is most useful for a photo of shoes on a shop shelf?',
            options: ['sneakers.jpg', 'Blue running shoes on a shelf', 'Image of shoes, photo, picture'],
            answer: 1,
            explain: 'Good alt text says what matters in the picture. A file name says nothing, and a keyword list does not describe the photo.'
          },
          keyPoint: 'Use real buttons, links and labels. Many accessibility problems start with a styled box that pretends to be a button.',
          cards: [
            { front: 'What is alt text for?', back: 'Describing an image for people who cannot see it.' },
            { front: 'What should a decorative image use for alt?', back: 'An empty alt attribute, alt="", so it is skipped.' }
          ]
        }
      ],
      quiz: [
        { question: 'Which language describes the structure of a web page?', options: ['CSS', 'HTML', 'SQL'], answer: 1, explanation: 'HTML names the parts of a page, such as headings and paragraphs. CSS styles them, and SQL is used for databases.' },
        { question: 'What does CSS mainly control?', options: ['Visual presentation', 'Database records', 'Internet speed'], answer: 0, explanation: 'CSS sets how things look: colour, spacing, type and layout.' },
        { question: 'What is a good start for a page heading structure?', options: ['One clear h1 for the page title', 'No headings at all', 'Ten h1 headings in a row'], answer: 0, explanation: 'One h1 names the page, and h2 headings organise the sections under it.' },
        { question: 'Why add alt text to a meaningful image?', options: ['It makes the image load faster', 'A screen reader can tell people what the image shows', 'It changes the image colours'], answer: 1, explanation: 'Alt text describes the image for people who cannot see it.' },
        { question: 'Why use flexible widths such as max-width or a grid?', options: ['Content can adapt to small screens', 'It forces the page to stay one fixed width', 'It removes the need for headings'], answer: 0, explanation: 'Flexible widths let content wrap, which avoids sideways scrolling on a phone.' }
      ]
    },
    {
      id: 'everyday-data',
      title: 'Make sense of everyday data',
      subject: 'Thinking with numbers',
      summary: 'Ask questions that data can answer, pick a fair summary, choose a chart that fits, and spot charts that mislead.',
      minutes: 25,
      color: '#2F6FDB',
      ink: '#ffffff',
      art: '<svg viewBox="0 0 200 150" aria-hidden="true" focusable="false"><rect x="24" y="20" width="152" height="112" fill="#ffffff"/><rect x="34" y="104" width="16" height="18" fill="#2F6FDB"/><rect x="58" y="96" width="16" height="26" fill="#2F6FDB"/><rect x="82" y="34" width="16" height="88" fill="#F26B3A"/><rect x="106" y="98" width="16" height="24" fill="#2F6FDB"/><rect x="130" y="92" width="16" height="30" fill="#2F6FDB"/><line x1="30" y1="100" x2="170" y2="100" stroke="#1d1410" stroke-width="3" stroke-dasharray="7 5"/></svg>',
      lessons: [
        {
          id: 'questions',
          title: 'Start with a useful question',
          explain: [
            'Data is information collected for a reason. Before you look at numbers, write down the question you want to answer. A specific question tells you which numbers matter and which to ignore.',
            'A question like "Do students prefer the library to the canteen?" is clearer than "What do students think?" A chart cannot rescue a misleading or incomplete question.'
          ],
          example: 'Question: are campus snack prices higher than the shop across the road? Now you know to collect prices from both shops, on the same days, for the same items.',
          exercise: {
            type: 'pick',
            prompt: 'Which question is specific enough to answer with data?',
            options: ['Is the canteen good?', 'Do students spend more on lunch than on breakfast this month?', 'What is data?'],
            answer: 1,
            explain: 'A specific question names what to measure and over what period. "Is the canteen good?" does not say what counts as good.'
          },
          keyPoint: 'A chart cannot fix an unclear question. Decide what you want to know first.',
          cards: [
            { front: 'What should you write down before you look at data?', back: 'The specific question you want to answer.' },
            { front: 'Why is a specific question better?', back: 'It says what to measure, so you know which numbers matter.' }
          ]
        },
        {
          id: 'averages',
          title: 'Average or middle value?',
          explain: [
            'The mean is the sum of the values divided by how many there are. The median is the middle value once the values are sorted. With an even count, the median is the average of the two middle values.',
            'One very large or small value, an outlier, pulls the mean toward it. The median moves much less, so it often describes a typical value better.'
          ],
          example: 'Five students spend KES 2,000, 2,200, 2,400, 2,500 and 20,000 a month. The mean is KES 5,820. The median is KES 2,400, which is closer to what most of them spend.',
          exercise: {
            type: 'calc',
            prompt: 'Work out the mean of the five amounts in the example, in KES.',
            answer: 5820,
            explain: 'The five amounts add up to 29,100. Divide by 5 to get 5,820.'
          },
          keyPoint: 'When one value is extreme, report the median as well as the mean.',
          cards: [
            { front: 'How is the mean calculated?', back: 'The sum of the values divided by how many values there are.' },
            { front: 'Which summary is less affected by one outlier?', back: 'The median.' }
          ]
        },
        {
          id: 'charts',
          title: 'Pick a chart that fits the question',
          explain: [
            'A chart should answer one question. Bar charts compare separate categories. Line charts show change over time. Pie charts show parts of one whole, and work best with only a few slices.',
            'Choose the chart after you know the question, not before.'
          ],
          example: 'Comparing the price of a kilo of maize across five markets suits a bar chart. Showing the price every week across a term suits a line chart.',
          exercise: {
            type: 'match',
            prompt: 'Match each question to the chart that fits it.',
            pairs: [
              ['Which of five shops is cheapest for the same item?', 'Bar chart'],
              ['How did my spending change across the term?', 'Line chart'],
              ['What share of my allowance goes to each need?', 'Pie chart']
            ],
            explain: 'Bar charts compare categories, line charts show trends over time, and pie charts show shares of one whole.'
          },
          keyPoint: 'Start from the question, then choose the chart.',
          cards: [
            { front: 'What does a line chart show best?', back: 'Change over time.' },
            { front: 'When is a pie chart a good choice?', back: 'Showing a few parts of one whole.' }
          ]
        },
        {
          id: 'misleading',
          title: 'Spot a misleading chart',
          explain: [
            'Charts can mislead without lying. An axis that starts far above zero makes small gaps look huge. Missing context, such as how many people were surveyed, hides how much to trust the result.',
            'Check three things before you trust a chart: the axis, the sample, and the time period. The time range may have been chosen to make a trend look bigger.'
          ],
          example: 'Two results of 91 and 96 percent are drawn on an axis that starts at 90. The bar for 96 looks about six times taller than the bar for 91, though the gap is only 5 points.',
          exercise: {
            type: 'pick',
            prompt: 'A bar chart has its y-axis starting at 90 instead of 0. What is the main risk?',
            options: ['It makes small differences look large', 'It hides the chart title', 'It makes the bars harder to colour'],
            answer: 0,
            explain: 'A truncated axis stretches small differences. Read the numbers on the axis before you judge the size of a gap.'
          },
          keyPoint: 'Read the axis, the sample size and the dates before you trust a chart.',
          cards: [
            { front: 'What does a y-axis that starts above zero do?', back: 'It can make small differences look much larger than they are.' },
            { front: 'What three things should you check on a chart?', back: 'The axis, the sample, and the time period.' }
          ]
        }
      ],
      quiz: [
        { question: 'What should you write down before comparing data?', options: ['A chart colour', 'A clear, specific question', 'The largest value only'], answer: 1, explanation: 'A specific question tells you what to measure and which numbers to ignore.' },
        { question: 'Which measure is usually less affected by one extreme value?', options: ['Median', 'Mean', 'Total'], answer: 0, explanation: 'The median is the middle value, so one extreme value moves it much less than it moves the mean.' },
        { question: 'How is the mean calculated?', options: ['The middle value after sorting', 'The largest value minus the smallest', 'The sum of the values divided by how many there are'], answer: 2, explanation: 'The mean adds all the values and divides by the number of values.' },
        { question: 'Which chart best shows change over a term?', options: ['Line chart', 'Pie chart', 'A single number in a box'], answer: 0, explanation: 'Line charts show change over time, so the rise and fall is easy to see.' },
        { question: 'A bar chart axis starts at 90. What should you check first?', options: ['Whether the gap is exaggerated by the axis', 'Whether the bars are colourful', 'Whether the title is in capitals'], answer: 0, explanation: 'When the axis does not start at zero, small differences can look much bigger than they are.' }
      ]
    },
    {
      id: 'calm-focus',
      title: 'A calmer focus routine',
      subject: 'Wellbeing and work',
      summary: 'Shape a realistic routine for doing one thing at a time, planning the day, and taking breaks that help.',
      minutes: 20,
      color: '#F2B705',
      ink: '#1d1600',
      art: '<svg viewBox="0 0 200 150" aria-hidden="true" focusable="false"><circle cx="90" cy="75" r="46" fill="none" stroke="#1d1600" stroke-width="10"/><path d="M90 29 A46 46 0 0 1 136 75" fill="none" stroke="#ffffff" stroke-width="10" stroke-linecap="round"/><circle cx="90" cy="75" r="8" fill="#1d1600"/><rect x="140" y="96" width="44" height="40" rx="2" fill="#ffffff"/><path d="M149 116 l7 7 l13 -14" fill="none" stroke="#1d1600" stroke-width="5"/></svg>',
      lessons: [
        {
          id: 'one-task',
          title: 'Make space for one task',
          explain: [
            'Focused work is easier when the next step is visible and distractions are out of reach. Choose one small task and write down what done looks like before you start.',
            'A short, deliberate work period is a practical place to begin. You can extend it once starting feels easy.'
          ],
          example: 'Instead of "work on the essay", write "draft the summary, pages 1 to 2, about 300 words". You will know when you have finished.',
          exercise: {
            type: 'order',
            prompt: 'Put these steps in order for starting a focus session.',
            items: [
              'Write the task in one clear sentence',
              'Put the phone in another room or a bag',
              'Set a timer for a short work period',
              'Work on the task until the timer rings'
            ],
            explain: 'Define the task first and move the phone away, then start the timer, so none of the work period is lost.'
          },
          keyPoint: 'Define done before you start. A vague task is hard to finish.',
          cards: [
            { front: 'What makes a task easier to start?', back: 'Writing it as one clear, specific sentence.' },
            { front: 'What should you write down before a focus session?', back: 'What done looks like for this task.' }
          ]
        },
        {
          id: 'rest',
          title: 'Rest is part of the routine',
          explain: [
            'Attention rises and falls. A brief break after a focused stretch helps you reset. Stand up, drink water, or look at something far away from the screen.',
            'Some people work in 25-minute blocks with a 5-minute break. That is one option, not a rule. Adjust the length to fit your energy and your timetable.'
          ],
          example: 'After a 25-minute block, you stand up, fill your water bottle and look out of the window for five minutes. Then you choose whether to start another block.',
          exercise: {
            type: 'pick',
            prompt: 'What makes a break more likely to help you reset?',
            options: ['Scrolling social media for an hour', 'Standing up, drinking water and looking at something far away', 'Skipping lunch to make up time'],
            answer: 1,
            explain: 'A short physical break away from the screen gives your attention a rest. A long scroll or a skipped meal usually does not.'
          },
          keyPoint: 'Plan breaks before you feel exhausted, and keep them short.',
          cards: [
            { front: 'What is a good short break?', back: 'Standing up, drinking water, or looking away from the screen.' },
            { front: 'Is a fixed work-break pattern a rule?', back: 'No. It is one option you can adjust.' }
          ]
        },
        {
          id: 'plan-day',
          title: 'Pick three priorities',
          explain: [
            'Write down the three most important tasks for the day. A short list is easier to finish than a long list you never get to the end of.',
            'Put the hardest task first if that is when your energy is highest. Leave the small tasks for the end of the day.'
          ],
          example: 'For a Tuesday: 1. Finish section 2 of the lab report. 2. Revise chapter 4 for Thursday. 3. Reply to the group chat about the project.',
          exercise: {
            type: 'calc',
            prompt: 'Three tasks take 35 minutes each. You have a 2 hour free window. How many minutes are left over?',
            answer: 15,
            explain: 'Three tasks of 35 minutes take 105 minutes. Two hours is 120 minutes, so 15 minutes are left over.'
          },
          keyPoint: 'Three clear priorities beat a list of thirty tasks.',
          cards: [
            { front: 'How many priorities should a daily plan start with?', back: 'Three, so the list stays short enough to finish.' },
            { front: 'Where should the hardest task go?', back: 'First, when your energy is highest.' }
          ]
        },
        {
          id: 'phone-distance',
          title: 'Reduce the pull of your phone',
          explain: [
            'Notifications pull attention even when you do not answer them. Turn off alerts that are not urgent, and keep the phone out of reach during a work block.',
            'Make the distracting option harder to reach, rather than relying on willpower alone.'
          ],
          example: 'You switch off chat notifications for two hours, then put the phone in your bag on the other side of the room. If you need it, you can still get it.',
          exercise: {
            type: 'pick',
            prompt: 'Which change reduces the pull of your phone the most?',
            options: ['Keep the phone face up on the desk', 'Turn off non-urgent alerts and put the phone in a bag', 'Check it every five minutes to stay in control'],
            answer: 1,
            explain: 'Fewer alerts and a longer distance mean fewer chances to be pulled away. Keeping the phone in sight keeps the pull close.'
          },
          keyPoint: 'Change the setup, not only your intentions.',
          cards: [
            { front: 'What is one way to reduce phone distractions?', back: 'Turn off non-urgent alerts.' },
            { front: 'Why put the phone out of reach?', back: 'So the distraction takes more effort than ignoring it.' }
          ]
        }
      ],
      quiz: [
        { question: 'What is a helpful first step for focused work?', options: ['Choose one small task', 'Open more tabs', 'Skip planning'], answer: 0, explanation: 'One small task that you can describe clearly is much easier to start than a vague goal.' },
        { question: 'What can a short break help you do?', options: ['Avoid every distraction', 'Reset your attention', 'Guarantee perfect focus'], answer: 1, explanation: 'A short break gives attention a rest. It does not remove every distraction or guarantee perfect focus.' },
        { question: 'How should a focus routine be treated?', options: ['As a flexible guide', 'As a strict test', 'As a replacement for rest'], answer: 0, explanation: 'A routine works best when you adjust it to your energy and your timetable.' },
        { question: 'A plan has three tasks of 50 minutes each. Which rule is most sensible?', options: ['Put the hardest task first if energy is highest', 'Always do the smallest task first', 'Start with the phone'], answer: 0, explanation: 'Doing the hardest task when your energy is highest is a practical way to order the day.' },
        { question: 'Which change helps reduce phone distraction?', options: ['Turning off non-urgent alerts', 'Checking it more often', 'Keeping it face up on the desk'], answer: 0, explanation: 'Fewer alerts means fewer interruptions, which makes focus easier to keep.' }
      ]
    },
    {
      id: 'money-basics',
      title: 'Money basics on a student budget',
      subject: 'Money',
      summary: 'Write down what comes in and goes out, plan each shilling, start a small buffer, and spot money traps.',
      minutes: 35,
      color: '#1E9E6A',
      ink: '#0f1d16',
      art: '<svg viewBox="0 0 200 150" aria-hidden="true" focusable="false"><rect x="22" y="26" width="92" height="104" fill="#ffffff"/><rect x="34" y="44" width="40" height="7" fill="#0f1d16"/><rect x="34" y="62" width="68" height="4" fill="#d8efe4"/><rect x="34" y="74" width="60" height="4" fill="#d8efe4"/><rect x="34" y="86" width="68" height="4" fill="#d8efe4"/><rect x="34" y="98" width="50" height="4" fill="#d8efe4"/><rect x="34" y="110" width="30" height="7" fill="#0f1d16"/><ellipse cx="146" cy="104" rx="32" ry="10" fill="#0f1d16"/><rect x="114" y="88" width="64" height="16" fill="#0f1d16"/><ellipse cx="146" cy="88" rx="32" ry="10" fill="#ffffff"/><ellipse cx="146" cy="72" rx="26" ry="8" fill="#0f1d16"/><rect x="120" y="60" width="52" height="12" fill="#0f1d16"/><ellipse cx="146" cy="60" rx="26" ry="8" fill="#ffffff"/></svg>',
      lessons: [
        {
          id: 'income-expenses',
          title: 'Know what comes in and what goes out',
          explain: [
            'Start by writing down everything that comes in and goes out over one month. Fixed costs stay about the same each month, such as a rent share or a data bundle. Variable costs change, such as food, transport and printing.',
            'Include the small costs too. Ten shillings for a biro is still money leaving your account.'
          ],
          example: 'Income: an allowance of KES 12,000. Fixed costs: rent share KES 5,000 and data KES 500. Variable costs: food, transport, printing. The amount left for variable costs is KES 6,500.',
          exercise: {
            type: 'calc',
            prompt: 'Your allowance is KES 12,000 and fixed costs are KES 5,500. How many shillings are left for variable costs?',
            answer: 6500,
            explain: '12,000 minus 5,500 leaves 6,500.'
          },
          keyPoint: 'You cannot plan what you have not written down.',
          cards: [
            { front: 'What is a fixed cost?', back: 'A cost that stays about the same each month, such as a rent share.' },
            { front: 'What is a variable cost?', back: 'A cost that changes from month to month, such as food or transport.' }
          ]
        },
        {
          id: 'budget-plan',
          title: 'Build a simple monthly budget',
          explain: [
            'A budget gives each shilling a job before the month starts. Set a limit for each category, such as food or transport, then check spending once a week. A budget is a plan to adjust, not a test you pass or fail.',
            'A simple order helps: cover needs first, then set a saving aside, then plan wants with what is left. If the total is too high, change one limit rather than giving up on the whole plan.'
          ],
          example: 'On KES 12,000: needs KES 7,000 (rent share, food, transport, data), savings KES 1,500 and wants KES 3,500. The three add up to the full allowance.',
          exercise: {
            type: 'order',
            prompt: 'Put these budgeting steps in order.',
            items: [
              'Write down your total income for the month',
              'List the fixed costs you must pay',
              'Set a limit for each variable category',
              'Check spending at the end of each week and adjust'
            ],
            explain: 'Start with what comes in, then what must go out, then the flexible limits, then regular checks.'
          },
          keyPoint: 'A budget you check every week is more useful than a perfect one you never open.',
          cards: [
            { front: 'What are needs, wants and savings in a simple budget?', back: 'Needs are covered first, then a saving is set aside, then wants use what is left.' },
            { front: 'What should you do if the total is too high?', back: 'Change one limit, then keep the rest of the plan.' }
          ]
        },
        {
          id: 'small-buffer',
          title: 'Start a small buffer for surprises',
          explain: [
            'Surprises happen. A bus fare goes up, a phone screen cracks, or a textbook is needed in a hurry. A small buffer, money set aside for surprises, stops these from turning into missed classes or borrowing.',
            'Start with an amount you can keep every week, even if it feels small. Saving the same amount on a set day is easier than saving whatever is left at the end of the month.'
          ],
          example: 'Setting aside KES 200 a week grows to KES 2,400 after 12 weeks.',
          exercise: {
            type: 'calc',
            prompt: 'You save KES 150 a week. How many weeks until you have KES 1,800?',
            answer: 12,
            explain: '1,800 divided by 150 is 12.'
          },
          keyPoint: 'Move the saving on the day money arrives, not from what is left at the end.',
          cards: [
            { front: 'What is a buffer?', back: 'Money set aside for surprise costs.' },
            { front: 'When is the easiest time to save?', back: 'On the day the money arrives, before you spend it.' }
          ]
        },
        {
          id: 'money-traps',
          title: 'Spot a money trap',
          explain: [
            'Some offers are built to take your money. Warning signs include a request to pay upfront to get a job or a prize, pressure to act right now, and anyone who asks for your PIN, password or one-time code.',
            'Mobile money PINs and one-time codes are for you alone. If in doubt, end the conversation and contact the service through its official number or app.'
          ],
          example: 'A message says you have won KES 50,000 and asks you to send KES 1,000 to unlock it. That is a trap. You never pay to receive a prize.',
          exercise: {
            type: 'pick',
            prompt: 'Which message is a warning sign?',
            options: ['Your bank app asks you to log in inside the official app', 'A message asks for your mobile money PIN to claim a prize', 'A shop lists its prices on a sign by the till'],
            answer: 1,
            explain: 'Nobody needs your PIN to pay you or to give you a prize. Treat any request for it as a scam.'
          },
          keyPoint: 'You never need to share a PIN or password to receive money or a prize.',
          cards: [
            { front: 'Do you ever need to pay to receive a prize?', back: 'No. Treat any request for an upfront payment as a warning sign.' },
            { front: 'Who should know your mobile money PIN?', back: 'Only you.' }
          ]
        }
      ],
      quiz: [
        { question: 'Which cost is a fixed cost?', options: ['Rent share', 'Snacks on a Thursday', 'Taxi fares home'], answer: 0, explanation: 'Fixed costs stay about the same each month. A rent share is usually one of them, while snacks and taxi fares change.' },
        { question: 'Your allowance is KES 12,000 and fixed costs are KES 5,500. What is left?', options: ['KES 6,500', 'KES 17,500', 'KES 5,500'], answer: 0, explanation: '12,000 minus 5,500 is 6,500.' },
        { question: 'You save KES 200 a week for 12 weeks. How much have you saved?', options: ['KES 2,000', 'KES 2,400', 'KES 2,800'], answer: 1, explanation: '200 multiplied by 12 is 2,400.' },
        { question: 'A message says you won a prize and asks for your PIN to claim it. What is it most likely?', options: ['A prize you can claim', 'A scam', 'A routine bank update'], answer: 1, explanation: 'You never need your PIN to receive a prize or a payment, so treat the request as a scam.' },
        { question: 'Which budgeting order makes the most sense?', options: ['Wants first, then needs', 'Needs first, then savings, then wants', 'Savings only, with needs paid from what is left'], answer: 1, explanation: 'Covering needs first keeps the essentials safe, and saving before wants means it does not depend on what is left over.' }
      ]
    },
    {
      id: 'study-skills',
      title: 'Study skills that work',
      subject: 'Learning how to learn',
      summary: 'Use recall, spaced practice, planned sessions and mistake logs to remember more of what you study.',
      minutes: 30,
      color: '#C8325E',
      ink: '#ffffff',
      art: '<svg viewBox="0 0 200 150" aria-hidden="true" focusable="false"><rect x="60" y="34" width="80" height="56" rx="3" fill="#ffffff" transform="rotate(-12 100 62)"/><rect x="62" y="40" width="80" height="56" rx="3" fill="#1d1417" transform="rotate(4 100 68)"/><rect x="60" y="44" width="80" height="56" rx="3" fill="#F2B705"/><text x="100" y="82" text-anchor="middle" font-family="sans-serif" font-size="30" font-weight="700" fill="#1d1417">?</text><path d="M26 118 H176" stroke="#ffffff" stroke-width="3"/><circle cx="30" cy="118" r="6" fill="#ffffff"/><circle cx="62" cy="118" r="6" fill="#ffffff"/><circle cx="110" cy="118" r="6" fill="#ffffff"/><circle cx="172" cy="118" r="6" fill="#ffffff"/></svg>',
      lessons: [
        {
          id: 'active-recall',
          title: 'Test yourself instead of rereading',
          explain: [
            'Retrieval practice means pulling an answer out of memory before you check your notes. Rereading and highlighting feel productive, but they often leave you recognising material rather than remembering it.',
            'Turn your notes into questions. Answer them with the notes closed, then check. The effort of recalling is what strengthens memory.'
          ],
          example: 'After a lecture on photosynthesis, close the notes and write everything you remember in two minutes. Then compare with the notes and write down what you missed.',
          exercise: {
            type: 'pick',
            prompt: 'Which study method uses retrieval practice?',
            options: ['Highlighting the whole chapter in yellow', 'Writing questions from memory, answering them, then checking', 'Copying your notes word for word'],
            answer: 1,
            explain: 'Retrieval means producing the answer yourself. Highlighting and copying keep you in the material without asking you to recall it.'
          },
          keyPoint: 'If you cannot write it from memory, you have not learned it yet.',
          cards: [
            { front: 'What is retrieval practice?', back: 'Pulling an answer out of memory before checking the notes.' },
            { front: 'Why is rereading weaker than recall?', back: 'It can leave you recognising material instead of remembering it.' }
          ]
        },
        {
          id: 'spacing',
          title: 'Spread practice over several days',
          explain: [
            'Spaced practice means returning to material after increasing gaps, for example after one day, then three days, then a week. Each return takes a little effort, and that effort helps the material stay.',
            'Cramming the night before can help for a test tomorrow, but the material tends to fade quickly. Several short sessions spread over days usually help you remember for longer.'
          ],
          example: 'A list of 40 vocabulary words: review on day 1, day 3, day 7 and day 15, each time for about 10 minutes.',
          exercise: {
            type: 'order',
            prompt: 'Put the review steps for one topic in order.',
            items: [
              'Learn the material the first time',
              'Review it the next day',
              'Review it again a few days later',
              'Review it after a longer gap'
            ],
            explain: 'Each review comes after a longer gap than the one before it.'
          },
          keyPoint: 'Short sessions spread over days usually beat one long session the night before.',
          cards: [
            { front: 'What is spaced practice?', back: 'Returning to material after increasing gaps of time.' },
            { front: 'What is the downside of cramming?', back: 'The material tends to fade quickly after the test.' }
          ]
        },
        {
          id: 'plan-week',
          title: 'Plan sessions around specific tasks',
          explain: [
            'A study plan works when each session has a specific task. Write "practise 10 chemistry equations" rather than "study chemistry". Give every subject at least one session each week, so nothing waits until the exam.',
            'Keep sessions short enough that you will actually start them. Forty-five minutes with one clear goal is often easier than three hours with no plan.'
          ],
          example: 'Three subjects with two sessions of 45 minutes each: six sessions, 270 minutes, which is 4.5 hours a week.',
          exercise: {
            type: 'calc',
            prompt: 'You plan 6 sessions of 45 minutes each. How many hours is that?',
            answer: 4.5,
            explain: 'Six times 45 is 270 minutes, which is 4.5 hours.'
          },
          keyPoint: 'Plan the task, not just the hours.',
          cards: [
            { front: 'What makes a study session specific?', back: 'A named task with a clear goal, such as practising 10 equations.' },
            { front: 'Why give every subject a session each week?', back: 'So nothing waits until the exam.' }
          ]
        },
        {
          id: 'errors',
          title: 'Learn from your mistakes',
          explain: [
            'Wrong answers are useful when you find out why they were wrong. Go back through each mistake and write one line: what happened, and what you will do differently.',
            'Mistakes that cluster around one type of question point to one gap. Fix that gap, rather than trying to fix every question.'
          ],
          example: 'You lost marks on a percentage question because you read "increase" as "total". Your line: "Read the verb first. Increase means add a percentage to the original."',
          exercise: {
            type: 'match',
            prompt: 'Match each mistake to a fix that suits it.',
            pairs: [
              ['I read the question too quickly', 'Underline the key verb and the units before you start'],
              ['I knew the idea but forgot a step', 'Write the steps on a card and tick each one off'],
              ['I ran out of time on the last questions', 'Practise with a timer, skip hard questions, then return to them']
            ],
            explain: 'Each fix targets the cause of the mistake, so matching them to the problem is the first step.'
          },
          keyPoint: 'Keep a mistake log with the cause. Patterns in the log show what to practise.',
          cards: [
            { front: 'What should a mistake log record?', back: 'What went wrong and what you will do differently.' },
            { front: 'What should you fix when mistakes cluster?', back: 'The one gap behind them, not every question.' }
          ]
        }
      ],
      quiz: [
        { question: 'Which study method is retrieval practice?', options: ['Rereading your notes', 'Answering questions from memory, then checking', 'Highlighting key lines'], answer: 1, explanation: 'Retrieval practice means producing the answer from memory before you check it.' },
        { question: 'Why does spacing help memory?', options: ['It gives you one very long session', 'It returns you to material after gaps, which helps it last', 'It removes the need for review'], answer: 1, explanation: 'Returning after gaps requires effort, and that effort helps the material stay in memory.' },
        { question: 'What makes a study session most useful?', options: ['A specific task', 'The whole subject', 'A number of hours only'], answer: 0, explanation: 'A specific task such as "practise 10 equations" tells you exactly what to do.' },
        { question: 'What is the best use of a wrong answer?', options: ['Ignore it and move on', 'Note what caused it and the fix', 'Erase it from your notes'], answer: 1, explanation: 'Understanding why an answer was wrong is how you stop making the same mistake.' },
        { question: 'What does cramming the night before do?', options: ['Can help for tomorrow but tends to fade quickly', 'Builds long-term memory reliably', 'Replaces all review'], answer: 0, explanation: 'Cramming can help for a short time, but spaced review is better for remembering over weeks.' }
      ]
    },
    {
      id: 'writing-clearly',
      title: 'Writing clearly for assignments',
      subject: 'Writing',
      summary: 'Make a clear claim, build paragraphs around one idea, cut padding, and credit every source you use.',
      minutes: 35,
      color: '#6B4EE6',
      ink: '#ffffff',
      art: '<svg viewBox="0 0 200 150" aria-hidden="true" focusable="false"><rect x="36" y="24" width="96" height="112" fill="#ffffff"/><rect x="50" y="44" width="62" height="7" fill="#6B4EE6"/><rect x="50" y="62" width="70" height="4" fill="#d9d2f7"/><rect x="50" y="74" width="64" height="4" fill="#d9d2f7"/><rect x="50" y="86" width="70" height="4" fill="#d9d2f7"/><rect x="50" y="98" width="40" height="4" fill="#d9d2f7"/><g transform="rotate(35 150 70)"><rect x="140" y="20" width="18" height="90" fill="#F2B705"/><polygon points="140,110 158,110 149,128" fill="#1d1417"/><rect x="140" y="14" width="18" height="8" fill="#C8325E"/></g><circle cx="152" cy="118" r="16" fill="#1d1417"/><path d="M144 118 l6 6 l11 -12" fill="none" stroke="#ffffff" stroke-width="4"/></svg>',
      lessons: [
        {
          id: 'thesis',
          title: 'Start with a clear claim',
          explain: [
            'A thesis is the main claim your essay defends. It should be a statement a reader could disagree with, not a topic or a description.',
            'Put it near the start, then test it: after reading your introduction, can the reader say what you think and why?'
          ],
          example: 'Weak: "This essay is about mobile money." Stronger: "Mobile money helps small traders keep records, but it also makes small payments easy to forget."',
          exercise: {
            type: 'pick',
            prompt: 'Which sentence is the strongest thesis?',
            options: ['This essay discusses bus fares in Nairobi.', 'Bus fares are expensive.', 'Fare rises hit students hardest because they have the least room to absorb them.'],
            answer: 2,
            explain: 'The first is a topic, the second is vague, and the third says what you think and gives a reason a reader could test.'
          },
          keyPoint: 'A thesis is a claim you can argue for, not a topic you can describe.',
          cards: [
            { front: 'What is a thesis?', back: 'The main claim your essay defends.' },
            { front: 'Is a topic such as "mobile money" a thesis?', back: 'No. A topic is not a claim a reader could disagree with.' }
          ]
        },
        {
          id: 'paragraphs',
          title: 'One idea per paragraph',
          explain: [
            'Give each paragraph one main idea. Open with a topic sentence that states it, add evidence such as a figure, quote or example, then explain how the evidence supports your thesis.',
            'Finish with a link to the next paragraph, so the reader can follow the argument from one point to the next.'
          ],
          example: 'Topic sentence: many students at our campus spend little on transport. Evidence: suppose your survey found that 25 of 40 students walk to class. Explanation: most of the group has no daily fare, so a fare rise would affect a minority of them.',
          exercise: {
            type: 'order',
            prompt: 'Put the parts of a paragraph in order.',
            items: [
              'Topic sentence with the main idea',
              'Evidence such as a figure, quote or example',
              'Explanation of why the evidence matters',
              'Link to the next point'
            ],
            explain: 'A paragraph states its idea, supports it, explains the support, then links on.'
          },
          keyPoint: 'One idea per paragraph, and every paragraph supports the thesis.',
          cards: [
            { front: 'What does a topic sentence do?', back: 'It states the main idea of the paragraph.' },
            { front: 'What should follow the evidence?', back: 'An explanation of how it supports your thesis.' }
          ]
        },
        {
          id: 'sentences',
          title: 'Cut the padding',
          explain: [
            'Clear writing uses plain words and verbs that do the work. Phrases such as "it is important to note that" and "in a sense" add length without meaning. Delete them and check whether the sentence still says what you meant.',
            'Short sentences are not always better, but a long sentence should still carry one idea clearly.'
          ],
          example: 'Before: "It is important to note that the results were, in a sense, somewhat unclear." After: "The results were unclear."',
          exercise: {
            type: 'pick',
            prompt: 'Which version is clearer?',
            options: ['There was a need for further consideration of the matter of fees.', 'We need to decide the fee policy.', 'Fee policy consideration is required in order to proceed.'],
            answer: 1,
            explain: 'Direct verbs and short phrases are clearer than noun phrases such as "consideration of the matter".'
          },
          keyPoint: 'If a word does not change the meaning, cut it.',
          cards: [
            { front: 'What is padding in writing?', back: 'Words that add length without adding meaning.' },
            { front: 'What is a good test for a phrase?', back: 'Delete it and check whether the meaning changed.' }
          ]
        },
        {
          id: 'sources',
          title: 'Cite what you use',
          explain: [
            'Credit every idea, fact or quote that is not your own. A direct quote uses the exact words, in quotation marks. A paraphrase rewrites the idea in your own words, and you still cite it.',
            'Common knowledge, such as the fact that water boils at 100 degrees Celsius at sea level, often needs no citation. When unsure, cite it. Your course sets the referencing style, so check the guide your lecturer gave you.'
          ],
          example: 'Direct quote: "small savings build a buffer" (Author, 2020, p. 4). Paraphrase: small, regular savings can cover surprise costs (Author, 2020). Both need the source.',
          exercise: {
            type: 'match',
            prompt: 'Match each way of using a source to what you must do.',
            pairs: [
              ['Direct quote', 'Copy the exact words, put them in quotation marks, and add the source and page'],
              ['Paraphrase', 'Rewrite the idea in your own words and still cite the source'],
              ['Common knowledge', 'A widely known fact that most readers already accept, usually without a citation']
            ],
            explain: 'Credit the source for any words or ideas you took from someone else, including paraphrases.'
          },
          keyPoint: 'Changing the words does not remove the need to cite the idea.',
          cards: [
            { front: 'What must a direct quote have?', back: 'Exact words, quotation marks, and a citation with the page.' },
            { front: 'Does a paraphrase need a citation?', back: 'Yes. You still credit the idea.' }
          ]
        }
      ],
      quiz: [
        { question: 'What is a thesis?', options: ['A topic such as "mobile money"', 'An arguable main claim the essay defends', 'A list of sources'], answer: 1, explanation: 'A thesis is a claim a reader could disagree with, and the essay argues for it.' },
        { question: 'What does a topic sentence do?', options: ['States the main idea of the paragraph', 'Ends the paragraph with a summary', 'Lists the references'], answer: 0, explanation: 'The topic sentence tells the reader what the paragraph is about.' },
        { question: 'Which sentence is clearer?', options: ['It is important to note that fees were raised.', 'Fees rose.', 'Fees were, in a sense, somewhat raised.'], answer: 1, explanation: 'Plain, direct wording is clearer. The other two add phrases that do not change the meaning.' },
        { question: 'How should you handle a direct quote?', options: ['Put it in quotation marks and cite it', 'Change one word and skip the citation', 'Use it without a source because it is short'], answer: 0, explanation: 'Exact words need quotation marks and a citation with the source and page.' },
        { question: 'Does a paraphrase still need a citation?', options: ['Yes, because the idea came from a source', 'No, because the words changed', 'Only if it is a chart'], answer: 0, explanation: 'Changing the words does not remove the need to credit the idea.' }
      ]
    }
  ];

  const api = { courses };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.OpenStudyCourses = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
