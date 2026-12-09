const lessons = [
  {
    id: 'basics', icon: 'spark',
    title: 'Learn the basics',
    description: 'Write a clear prompt and check the result.',
    example: 'Turn “Reply to this message” into a clear prompt.',
    lesson: 'Turn a vague request into a clear prompt',
    scenario: 'A guest asks what time they can check in. “Reply to this message” gives AI nothing to work with, so it may guess your policy. A clear prompt gives it the task, the facts and the reply you want.',
    guestMessage: 'Hi, what time can we check in on Saturday?',
    facts: ['Standard check-in is 3 pm.', 'You text the door code on the morning of arrival.', 'Your messages are friendly and brief.'],
    weakPrompt: 'Reply to this message.',
    prompt: 'Write a friendly reply of no more than two sentences to a guest asking what time they can check in on Saturday. Standard check-in is 3 pm, and I text the door code on the morning of arrival. Use only these details.',
    adapt: 'Replace the guest’s question and your policy with your own, then say how long and how formal the reply should be.',
    output: 'Hi Alex, check-in on Saturday starts at 3 pm. I’ll text you the door code that morning.',
    check: 'Does the reply match the check-in time and door-code arrangement you supplied, without adding anything new?'
  },
  {
    id: 'reply', icon: 'message',
    title: 'Write or reply to a message',
    description: 'Draft a reply that sticks to the facts.',
    example: 'Reply to an early check-in request.',
    lesson: 'Reply to an early check-in request',
    scenario: 'A guest is arriving before your usual check-in time. You want to send a helpful reply while you check when the flat will be ready.',
    guestMessage: 'Hi! Our train gets in just before noon. Would it be possible to check in at 12?',
    facts: ['Standard check-in is 3 pm.', 'Early check-in depends on when cleaning finishes.', 'You still need to confirm the cleaning schedule.'],
    prompt: 'Draft a warm, concise reply to a guest asking to check in at noon. Standard check-in is 3 pm. Early check-in depends on when cleaning finishes, which I still need to confirm. Say I’ll check availability and get back to them. Use no more than three sentences.',
    adapt: 'Swap in the guest’s request, your actual policy and any details you still need to confirm. Adjust the tone and length to fit the conversation.',
    check: 'Which sentence should you revise before sending?',
    draft: ['Thanks for reaching out!', 'You’re welcome to check in at noon.', 'Looking forward to hosting you.'],
    unsupported: 1,
    correctFeedback: 'Noon is still unconfirmed, so the reply shouldn’t promise it.',
    retryHint: 'Look for the sentence that commits to an arrival time before you’ve checked with the cleaner.',
    illustration: 'guest-reply.svg',
    revised: 'Thanks for reaching out! Standard check-in is 3 pm, but I’ll check whether cleaning will be finished by noon and get back to you.'
  },
  {
    id: 'catch-up', icon: 'inbox',
    title: 'Catch up on messages',
    description: 'Pull out what changed and what needs a reply.',
    example: 'Summarise a guest email and a contractor update.',
    lesson: 'Catch up on two property updates',
    scenario: 'Two messages came in while you were away. You need a quick summary before responding.',
    facts: ['Guest email: the guest arrives Friday and asks if the shower will be working.', 'Contractor update: a part is expected Thursday and the repair date is still open.'],
    prompt: 'Summarise these two updates under “What changed”, “Needs a reply” and “Still to confirm”. Guest: I arrive Friday. Will the shower be working? Contractor: The part is expected Thursday. I’ll confirm a repair slot later. Keep uncertain dates and outcomes explicit.',
    adapt: 'Replace the updates with your own messages and change the headings to match the decisions you need to make.',
    output: 'What changed: The part is expected Thursday.\nNeeds a reply: The guest asked about the shower before arriving Friday.\nStill to confirm: The repair slot and whether the shower will be ready for Friday.',
    check: 'Does the summary distinguish the expected delivery from the unconfirmed repair?'
  },
  {
    id: 'checklist', icon: 'checklist',
    title: 'Turn notes into a checklist',
    description: 'Find actions, owners and due dates in rough notes.',
    example: 'Turn a contractor update into follow-ups.',
    lesson: 'Turn a maintenance update into a checklist',
    scenario: 'You took quick notes during a call about a loose stair rail.',
    facts: ['Jo will send a quote by Tuesday.', 'The property manager will tell guests by Friday.', 'The repair visit still needs booking.'],
    prompt: 'Turn these notes into a checklist with Action, Owner and Due date for each item. Jo sends a quote by Tuesday. The property manager tells guests by Friday. Book the repair visit. Mark any missing owner or due date as “To confirm”.',
    adapt: 'Replace the notes with your own and specify the checklist fields you need.',
    output: 'Send the quote · Jo · Tuesday\nTell guests · Property manager · Friday\nBook the repair visit · To confirm · To confirm',
    check: 'Did the draft leave the repair booking’s owner and due date open?'
  },
  {
    id: 'template', icon: 'document',
    title: 'Create a reusable template',
    description: 'Make a draft you can adapt for repeat tasks.',
    example: 'Make a check-in message for multiple properties.',
    lesson: 'Make a reusable check-in message',
    scenario: 'You manage three flats and want one message you can adapt for each property.',
    facts: ['Each message needs a guest name, property address, check-in time and entry instructions.', 'The entry arrangements vary by flat.'],
    prompt: 'Draft a friendly check-in message for guests. Use placeholders for [guest name], [property address], [check-in time] and [entry instructions]. Add a one-line reminder to verify the fields against the booking before sending.',
    adapt: 'Change the placeholders to fit your properties, then fill and verify each one for the current booking.',
    output: 'Hi [guest name], check-in at [property address] starts at [check-in time]. Here’s how to get in: [entry instructions]. See you soon!\n\nBefore sending, verify every field against the booking.',
    check: 'Can you fill in all four fields with verified information for this booking?'
  }
];

const dailyTips = [
  {
    title: 'Say what a good answer looks like',
    text: 'Ask for the format you need, such as “Give me a checklist with an owner and due date for each action.”'
  },
  {
    title: 'Tell AI what’s still unknown',
    text: 'Ask it to flag missing facts as “to confirm”. That makes them easier to spot when you review the draft.'
  },
  {
    title: 'Check the details that matter',
    text: 'Before sending a draft, compare names, dates and promises with the information you supplied.'
  },
  {
    title: 'Save prompts you use often',
    text: 'Replace details that change with placeholders like [guest name] or [check-in time]. Fill them in for each booking.'
  }
];

const testQuestions = [
  {
    prompt: 'Which prompt gives AI enough context to draft a useful reply?',
    options: [
      'Reply to this guest.',
      'Write a two-sentence reply. Check-in starts at 3 pm, and I’ll confirm whether noon is available.',
      'Say yes and make it sound friendly.'
    ],
    lessons: ['basics', 'reply'],
    correct: 1,
    explanation: 'Give AI the task, the facts it can use and the format you want.'
  },
  {
    prompt: 'A draft promises noon check-in. The cleaner hasn’t confirmed the flat will be ready. What should you do?',
    options: [
      'Send it and check with the cleaner later.',
      'Change the tone to sound more confident.',
      'Say you’ll check availability and get back to the guest.'
    ],
    lessons: ['reply'],
    correct: 2,
    explanation: 'Keep the early arrival tentative until cleaning is confirmed.'
  },
  {
    prompt: 'Your notes say “Book the repair” and give no owner or date. What should appear in the checklist?',
    options: [
      'Book the repair · Owner and date to confirm.',
      'Book the repair · Contractor · Tomorrow.',
      'Leave the repair out of the checklist.'
    ],
    lessons: ['checklist'],
    correct: 0,
    explanation: 'Keep the action visible and flag the missing owner and date for follow-up.'
  },
  {
    prompt: 'A contractor says the part arrives Thursday and the repair slot is still open. How should your summary describe the repair?',
    options: [
      'The shower will be fixed by Friday.',
      'The repair slot is still to confirm.',
      'Leave the repair out until it’s booked.'
    ],
    lessons: ['catch-up'],
    correct: 1,
    explanation: 'Keep uncertain dates explicit so you don’t pass on a promise nobody has made.'
  },
  {
    prompt: 'You’ve filled in your check-in template for a new booking. What should you do before sending it?',
    options: [
      'Send it, because the template worked last time.',
      'Check each field against this booking.',
      'Ask AI to fill in any fields you left blank.'
    ],
    lessons: ['template'],
    correct: 1,
    explanation: 'A template saves time, but the details change with every booking, so verify each field.'
  }
];
