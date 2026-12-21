const survey = {
 "pages": [
  {
   "page": 1,
   "section": 0,
   "part_page": 1,
   "part_total": 1,
   "title": "Safety at Your Airport",
   "help": ""
  },
  {
   "page": 2,
   "section": 1,
   "part_page": 1,
   "part_total": 2,
   "title": "Your work",
   "help": "Think of the U.S. airport where you worked most over the past 12 months. Use that airport throughout. Your answers help us show questions that fit your work."
  },
  {
   "page": 3,
   "section": 1,
   "part_page": 2,
   "part_total": 2,
   "title": "Your airport and responsibilities",
   "help": "The airport operator is the organization that runs this airport. It may be different from your employer."
  },
  {
   "page": 4,
   "section": 2,
   "part_page": 1,
   "part_total": 2,
   "title": "What would help you?",
   "help": "Think about the past 12 months, or your time here if shorter. All questions from here on are optional."
  },
  {
   "page": 5,
   "section": 2,
   "part_page": 2,
   "part_total": 2,
   "title": "Safety information at work",
   "help": "Think about the same airport and time period. You may skip any question."
  },
  {
   "page": 6,
   "section": 3,
   "part_page": 1,
   "part_total": 5,
   "title": "Your experience at work",
   "help": "Think about the past 12 months, or your time here if shorter. Senior leaders are those at your own organization. Your supervisor is the person who directs your work. Leave a statement blank if it does not apply or you cannot judge it."
  },
  {
   "page": 7,
   "section": 3,
   "part_page": 2,
   "part_total": 5,
   "title": "Your experience at work",
   "help": "Keep the same airport and time period in mind. Skip statements that do not apply or that you cannot judge."
  },
  {
   "page": 8,
   "section": 3,
   "part_page": 3,
   "part_total": 5,
   "title": "Your experience at work",
   "help": "Think about your usual work here. Skip statements that do not apply or that you cannot judge."
  },
  {
   "page": 9,
   "section": 3,
   "part_page": 4,
   "part_total": 5,
   "title": "Your experience at work",
   "help": "Use your own experience here. Skip statements that do not apply or that you cannot judge."
  },
  {
   "page": 10,
   "section": 3,
   "part_page": 5,
   "part_total": 5,
   "title": "Your experience at work",
   "help": "These are the last statements. Skip any that do not apply or that you cannot judge."
  }
 ],
 "questions": [
  {
   "id": "CONSENT",
   "page": 1,
   "type": "single",
   "prompt": "Have you read this information and do you agree to take part?",
   "required": true,
   "reading": [
    [
     "Why we are asking",
     "Embry-Riddle Aeronautical University invites you to help identify what people need to work safely at U.S. airports. Your answers will inform guidance for Airport Cooperative Research Program Project 04-37."
    ],
    [
     "Who can take part",
     "You must be 18 or older and currently work at or directly support a U.S. airport. You may work for the airport, a tenant, a contractor or another organization."
    ],
    [
     "What you will do",
     "This pilot takes about 20–25 minutes. You can also give written feedback in a separate, unlinked form for up to 10 minutes. We will keep pilot answers separate from the main survey. You will answer questions about your work, safety tools and everyday safety practices at one airport."
    ],
    [
     "Your choice",
     "Taking part is voluntary. To continue, answer the consent and eligibility questions, organization type, program responsibility and contact with other organizations. You can skip anything else or stop without penalty or effect on your job or relationship with Embry-Riddle. There is no payment or direct benefit."
    ],
    [
     "Possible risks",
     "Some questions may feel uncomfortable. If someone recognized your answers, your job or reputation could be affected. Answer privately when safe. Omit names, job titles, employer names, airport codes and incident details. Use your usual reporting channel for urgent hazards."
    ],
    [
     "Who can see your answers",
     "Only authorized study staff and required reviewers may see individual answers. Employers, airport operators, the panel and sponsor receive grouped findings. We review small groups and comments for details that could identify someone. We cannot guarantee complete confidentiality."
    ],
    [
     "Privacy and use of results",
     "The survey platform may process technical data. We will exclude IP addresses and location data from research files. The optional FAA lookup opens another site. We may present or publish group results. We will not publish raw answers. We do not plan to use your answers for separate future research."
    ],
    [
     "If you stop",
     "Unfinished answers may be stored temporarily. We will exclude and delete them. After submission, we cannot locate your answers to remove them. You can save or print this page."
    ],
    [
     "Questions",
     "See page 1 of the Word survey for study and participant rights contacts."
    ]
   ],
   "choices": [
    {
     "id": "yes",
     "label": "I agree to participate."
    },
    {
     "id": "no",
     "label": "I do not agree to participate."
    }
   ]
  },
  {
   "id": "AGE18",
   "page": 1,
   "type": "single",
   "prompt": "Are you 18 or older?",
   "help": "",
   "required": true,
   "condition": {
    "question": "CONSENT",
    "operator": "eq",
    "value": "yes"
   },
   "choices": [
    {
     "id": "yes",
     "label": "Yes"
    },
    {
     "id": "no",
     "label": "No"
    }
   ]
  },
  {
   "id": "ELIG",
   "page": 1,
   "type": "single",
   "prompt": "Do you currently work at or directly support a U.S. airport?",
   "help": "",
   "required": true,
   "condition": {
    "all": [
     {
      "question": "CONSENT",
      "operator": "eq",
      "value": "yes"
     },
     {
      "question": "AGE18",
      "operator": "eq",
      "value": "yes"
     }
    ]
   },
   "choices": [
    {
     "id": "yes",
     "label": "Yes"
    },
    {
     "id": "no",
     "label": "No"
    },
    {
     "id": "unsure",
     "label": "Unsure"
    }
   ]
  },
  {
   "id": "A1",
   "page": 2,
   "type": "single",
   "prompt": "Who do you work for at this airport?",
   "help": "Choose your main employer. If you work independently for a client, choose the client’s type. If you run a business here, choose its type.",
   "required": true,
   "choices": [
    {
     "id": "operator",
     "label": "Airport operator"
    },
    {
     "id": "airline",
     "label": "Airline"
    },
    {
     "id": "ground",
     "label": "Ground handling company"
    },
    {
     "id": "fbo",
     "label": "Fixed-base operator (FBO)"
    },
    {
     "id": "other",
     "label": "Another organization, such as a flight school, tenant or contractor"
    }
   ]
  },
  {
   "id": "A2",
   "page": 2,
   "type": "single",
   "prompt": "Which role takes up most of your time here?",
   "help": "",
   "required": false,
   "choices": [
    {
     "id": "executive",
     "label": "Executive or director"
    },
    {
     "id": "manager",
     "label": "Manager"
    },
    {
     "id": "supervisor",
     "label": "Supervisor or team lead"
    },
    {
     "id": "frontline",
     "label": "Frontline worker or individual contributor"
    },
    {
     "id": "other",
     "label": "Another role"
    }
   ]
  },
  {
   "id": "A2a",
   "page": 2,
   "type": "multi",
   "prompt": "What work do you do here?",
   "help": "Select all that apply, even if some duties take only a little of your time.",
   "required": false,
   "choices": [
    {
     "id": "operations",
     "label": "Airport operations"
    },
    {
     "id": "safety",
     "label": "Safety management"
    },
    {
     "id": "emergency",
     "label": "Emergency response"
    },
    {
     "id": "maintenance",
     "label": "Airside maintenance"
    },
    {
     "id": "planning",
     "label": "Planning or engineering"
    },
    {
     "id": "airline",
     "label": "Airline management"
    },
    {
     "id": "ground",
     "label": "Ground handling"
    },
    {
     "id": "fbo",
     "label": "Fixed-base operator (FBO) services"
    },
    {
     "id": "fuel",
     "label": "Refueling"
    },
    {
     "id": "wildlife",
     "label": "Wildlife management"
    },
    {
     "id": "atc",
     "label": "Air traffic services"
    },
    {
     "id": "flight",
     "label": "Flight training"
    },
    {
     "id": "other",
     "label": "Other activity"
    }
   ]
  },
  {
   "id": "A2a_Other",
   "page": 2,
   "type": "text",
   "prompt": "What other work do you do?",
   "help": "Use a few words only. Leave out names, locations and job titles. Limit 60 characters.",
   "required": false,
   "condition": {
    "question": "A2a",
    "operator": "in",
    "value": [
     "other"
    ]
   },
   "max_length": 60
  },
  {
   "id": "A0",
   "page": 3,
   "type": "single",
   "prompt": "Which FAA category describes this airport?",
   "help": "You can choose Unsure. To check, open the FAA list, find your airport in Appendix A and look for the service level and hub letter. Do not enter the airport name or code here.",
   "required": false,
   "url": "https://www.faa.gov/airports/planning_capacity/npias/current",
   "choices": [
    {
     "id": "large",
     "label": "Large hub (P, L)"
    },
    {
     "id": "medium",
     "label": "Medium hub (P, M)"
    },
    {
     "id": "small",
     "label": "Small hub (P, S)"
    },
    {
     "id": "nonhub",
     "label": "Nonhub primary (P, N)"
    },
    {
     "id": "commercial",
     "label": "Nonprimary commercial service (CS)"
    },
    {
     "id": "reliever",
     "label": "Reliever (R)"
    },
    {
     "id": "ga",
     "label": "General aviation (GA)"
    },
    {
     "id": "other",
     "label": "Other or not listed"
    },
    {
     "id": "unsure",
     "label": "Unsure"
    }
   ]
  },
  {
   "id": "A3",
   "page": 3,
   "type": "single",
   "prompt": "Has the airport operator assigned you to manage or review its airport-wide safety program?",
   "help": "Supervising a crew or managing only your company’s program does not count.",
   "required": true,
   "choices": [
    {
     "id": "direct",
     "label": "Yes, as airport operator staff"
    },
    {
     "id": "delegated",
     "label": "Yes, the operator assigned me this role through another organization"
    },
    {
     "id": "no",
     "label": "No"
    },
    {
     "id": "unsure",
     "label": "Unsure"
    }
   ]
  },
  {
   "id": "A4",
   "page": 3,
   "type": "single",
   "prompt": "Do you work with people from another organization to keep work safe at this airport?",
   "help": "Include routine handoffs, shared work areas and safety alerts during the past 12 months or your time here if shorter. No incident is needed.",
   "required": true,
   "choices": [
    {
     "id": "yes",
     "label": "Yes"
    },
    {
     "id": "no",
     "label": "No"
    },
    {
     "id": "unsure",
     "label": "Unsure"
    }
   ]
  },
  {
   "id": "A5",
   "page": 3,
   "type": "single",
   "prompt": "How long have you worked at or supported this airport?",
   "help": "",
   "required": false,
   "choices": [
    {
     "id": "under1",
     "label": "Less than 1 year"
    },
    {
     "id": "1to3",
     "label": "1 year to less than 4 years"
    },
    {
     "id": "4to9",
     "label": "4 years to less than 10 years"
    },
    {
     "id": "10plus",
     "label": "10 years or more"
    }
   ]
  },
  {
   "id": "G4",
   "page": 4,
   "type": "multi",
   "prompt": "Which changes would help you most?",
   "help": "Select up to two. You can describe another idea on the next page. Choose “No change needed” or “Unsure” alone.",
   "required": false,
   "max_select": 2,
   "choices": [
    {
     "id": "easy",
     "label": "An easier way to report hazards"
    },
    {
     "id": "protection",
     "label": "Protection from retaliation after reporting"
    },
    {
     "id": "feedback",
     "label": "Updates on what happened after a report"
    },
    {
     "id": "training",
     "label": "Training to spot hazards"
    },
    {
     "id": "how",
     "label": "Clear steps for reporting a hazard"
    },
    {
     "id": "voice",
     "label": "More chances to raise concerns"
    },
    {
     "id": "contact",
     "label": "A contact for issues involving other organizations"
    },
    {
     "id": "none",
     "label": "No change needed",
     "exclusive": true
    },
    {
     "id": "unsure",
     "label": "Unsure",
     "exclusive": true
    }
   ]
  },
  {
   "id": "G1",
   "page": 4,
   "type": "single",
   "prompt": "Have you used a tool or guide to track workers’ views about safety over time?",
   "help": "For example, a survey the airport repeats each year.",
   "required": false,
   "condition": {
    "question": "A3",
    "operator": "in",
    "value": [
     "direct",
     "delegated"
    ]
   },
   "context": "About the airport operator’s program",
   "choices": [
    {
     "id": "used",
     "label": "Yes, I have used one"
    },
    {
     "id": "available",
     "label": "We have one, but I have not used it"
    },
    {
     "id": "missing",
     "label": "We looked for one but found none"
    },
    {
     "id": "notlooked",
     "label": "We have not looked for one"
    },
    {
     "id": "unsure",
     "label": "Unsure"
    }
   ]
  },
  {
   "id": "G6",
   "page": 4,
   "type": "single",
   "prompt": "Where would help be most useful when tracking workers’ views?",
   "help": "Choose one. Skip if you are unsure.",
   "required": false,
   "condition": {
    "question": "A3",
    "operator": "in",
    "value": [
     "direct",
     "delegated"
    ]
   },
   "choices": [
    {
     "id": "questions",
     "label": "Choosing questions to ask repeatedly"
    },
    {
     "id": "private",
     "label": "Collecting feedback privately"
    },
    {
     "id": "trends",
     "label": "Interpreting changes over time"
    },
    {
     "id": "action",
     "label": "Turning findings into action"
    },
    {
     "id": "none",
     "label": "No additional help needed"
    }
   ]
  },
  {
   "id": "G2",
   "page": 4,
   "type": "multi",
   "prompt": "How did the airport operator ask workers about safety?",
   "help": "Select all that apply. Choose “Did not ask” or “Unsure” alone.",
   "required": false,
   "condition": {
    "question": "A3",
    "operator": "in",
    "value": [
     "direct",
     "delegated"
    ]
   },
   "choices": [
    {
     "id": "survey",
     "label": "Surveys"
    },
    {
     "id": "discussion",
     "label": "Meetings or conversations"
    },
    {
     "id": "other",
     "label": "Another method, such as worker representatives"
    },
    {
     "id": "none",
     "label": "Did not ask",
     "exclusive": true
    },
    {
     "id": "unsure",
     "label": "Unsure",
     "exclusive": true
    }
   ]
  },
  {
   "id": "G7",
   "page": 4,
   "type": "multi",
   "prompt": "What happened the last time the operator asked?",
   "help": "Select all that apply. Choose “No follow-up yet” or “Unsure” alone.",
   "required": false,
   "condition": {
    "all": [
     {
      "question": "A3",
      "operator": "in",
      "value": [
       "direct",
       "delegated"
      ]
     },
     {
      "question": "G2",
      "operator": "in",
      "value": [
       "survey",
       "discussion",
       "other"
      ]
     }
    ]
   },
   "choices": [
    {
     "id": "shared",
     "label": "Workers heard the results"
    },
    {
     "id": "planned",
     "label": "Someone was assigned to follow up"
    },
    {
     "id": "changed",
     "label": "A work practice changed"
    },
    {
     "id": "checked",
     "label": "The operator checked whether a change worked"
    },
    {
     "id": "none",
     "label": "No follow-up yet",
     "exclusive": true
    },
    {
     "id": "unsure",
     "label": "Unsure",
     "exclusive": true
    }
   ]
  },
  {
   "id": "G3",
   "page": 5,
   "type": "multi",
   "prompt": "How did the airport operator share safety information?",
   "help": "Select all that apply. Choose “Did not share information” or “Unsure” alone.",
   "required": false,
   "condition": {
    "question": "A3",
    "operator": "in",
    "value": [
     "direct",
     "delegated"
    ]
   },
   "context": "About the airport operator’s program",
   "choices": [
    {
     "id": "briefing",
     "label": "Briefings"
    },
    {
     "id": "alert",
     "label": "Written or digital alerts"
    },
    {
     "id": "training",
     "label": "Training"
    },
    {
     "id": "other",
     "label": "Another method"
    },
    {
     "id": "none",
     "label": "Did not share information",
     "exclusive": true
    },
    {
     "id": "unsure",
     "label": "Unsure",
     "exclusive": true
    }
   ]
  },
  {
   "id": "G8",
   "page": 5,
   "type": "multi",
   "prompt": "How did the operator check that the information reached workers?",
   "help": "Select all that apply. Choose “Did not check” or “Unsure” alone.",
   "required": false,
   "condition": {
    "all": [
     {
      "question": "A3",
      "operator": "in",
      "value": [
       "direct",
       "delegated"
      ]
     },
     {
      "question": "G3",
      "operator": "in",
      "value": [
       "briefing",
       "alert",
       "training",
       "other"
      ]
     }
    ]
   },
   "choices": [
    {
     "id": "record",
     "label": "Checked attendance or delivery records"
    },
    {
     "id": "asked",
     "label": "Asked workers what they received"
    },
    {
     "id": "other",
     "label": "Used another method"
    },
    {
     "id": "none",
     "label": "Did not check",
     "exclusive": true
    },
    {
     "id": "unsure",
     "label": "Unsure",
     "exclusive": true
    }
   ]
  },
  {
   "id": "G5",
   "page": 5,
   "type": "single",
   "prompt": "Did you receive a safety message or training from the airport operator?",
   "help": "Think of the most recent one. Include briefings and alerts.",
   "required": false,
   "context": "About your own experience",
   "choices": [
    {
     "id": "preventive",
     "label": "Yes, as part of routine safety work"
    },
    {
     "id": "event",
     "label": "Yes, after an event or near miss"
    },
    {
     "id": "other",
     "label": "Yes, for another reason or I am unsure why"
    },
    {
     "id": "none",
     "label": "No"
    },
    {
     "id": "unsure",
     "label": "Unsure whether I received one from the operator"
    }
   ]
  },
  {
   "id": "G9",
   "page": 5,
   "type": "single",
   "prompt": "How useful was it in deciding what to do at work?",
   "help": "Skip if you cannot judge.",
   "required": false,
   "condition": {
    "question": "G5",
    "operator": "in",
    "value": [
     "preventive",
     "event",
     "other"
    ]
   },
   "choices": [
    {
     "id": "1",
     "label": "Not at all useful"
    },
    {
     "id": "2",
     "label": "Slightly useful"
    },
    {
     "id": "3",
     "label": "Moderately useful"
    },
    {
     "id": "4",
     "label": "Very useful"
    },
    {
     "id": "5",
     "label": "Extremely useful"
    }
   ]
  },
  {
   "id": "G10",
   "page": 5,
   "type": "text",
   "prompt": "What guidance or tool would help you work more safely here?",
   "help": "A short suggestion is enough. Leave out names, airport codes, employers and incident details. Limit 600 characters.",
   "required": false,
   "max_length": 600
  },
  {
   "id": "M1",
   "page": 6,
   "type": "likert",
   "prompt": "How much do you agree with each statement?",
   "help": "",
   "required": false,
   "choices": [
    {
     "id": "1",
     "label": "Strongly disagree"
    },
    {
     "id": "2",
     "label": "Disagree"
    },
    {
     "id": "3",
     "label": "Neither agree nor disagree"
    },
    {
     "id": "4",
     "label": "Agree"
    },
    {
     "id": "5",
     "label": "Strongly agree"
    }
   ],
   "items": [
    {
     "id": "6.1",
     "label": "Senior leaders talk with us about safety where we work."
    },
    {
     "id": "6.2",
     "label": "Before an unfamiliar task, my supervisor explains how to do it safely."
    },
    {
     "id": "6.3",
     "label": "I expect my employer to treat me fairly if I report an honest mistake."
    },
    {
     "id": "6.4",
     "label": "I can question a decision I think could make my work unsafe."
    },
    {
     "id": "6.5",
     "label": "It is easy for me to report a hazard during my workday."
    },
    {
     "id": "6.6",
     "label": "My safety training prepares me for the tasks I do here."
    }
   ]
  },
  {
   "id": "X1",
   "page": 6,
   "type": "likert",
   "prompt": "Think about working with other organizations here.",
   "help": "",
   "required": false,
   "condition": {
    "question": "A4",
    "operator": "eq",
    "value": "yes"
   },
   "choices": [
    {
     "id": "1",
     "label": "Strongly disagree"
    },
    {
     "id": "2",
     "label": "Disagree"
    },
    {
     "id": "3",
     "label": "Neither agree nor disagree"
    },
    {
     "id": "4",
     "label": "Agree"
    },
    {
     "id": "5",
     "label": "Strongly agree"
    }
   ],
   "items": [
    {
     "id": "6.7",
     "label": "Other organizations warn my team in time when their plans affect our safety."
    }
   ]
  },
  {
   "id": "M2",
   "page": 7,
   "type": "likert",
   "prompt": "How much do you agree with each statement?",
   "help": "",
   "required": false,
   "choices": [
    {
     "id": "1",
     "label": "Strongly disagree"
    },
    {
     "id": "2",
     "label": "Disagree"
    },
    {
     "id": "3",
     "label": "Neither agree nor disagree"
    },
    {
     "id": "4",
     "label": "Agree"
    },
    {
     "id": "5",
     "label": "Strongly agree"
    }
   ],
   "items": [
    {
     "id": "7.1",
     "label": "My supervisor listens when I raise a safety concern."
    },
    {
     "id": "7.2",
     "label": "My team knows who follows up on safety concerns."
    },
    {
     "id": "7.3",
     "label": "People doing the work help identify hazards before a task begins."
    },
    {
     "id": "7.4",
     "label": "The airport operator warns me about hazards in time to adjust my work."
    },
    {
     "id": "7.5",
     "label": "My training helps me spot hazards in my work area."
    },
    {
     "id": "7.6",
     "label": "Senior leaders provide enough staff to work safely during busy periods."
    }
   ]
  },
  {
   "id": "X2",
   "page": 7,
   "type": "likert",
   "prompt": "Think about working with other organizations here.",
   "help": "",
   "required": false,
   "condition": {
    "question": "A4",
    "operator": "eq",
    "value": "yes"
   },
   "choices": [
    {
     "id": "1",
     "label": "Strongly disagree"
    },
    {
     "id": "2",
     "label": "Disagree"
    },
    {
     "id": "3",
     "label": "Neither agree nor disagree"
    },
    {
     "id": "4",
     "label": "Agree"
    },
    {
     "id": "5",
     "label": "Strongly agree"
    }
   ],
   "items": [
    {
     "id": "7.7",
     "label": "Before we share a work area, our organizations agree on safety precautions."
    }
   ]
  },
  {
   "id": "M3",
   "page": 8,
   "type": "likert",
   "prompt": "How much do you agree with each statement?",
   "help": "",
   "required": false,
   "choices": [
    {
     "id": "1",
     "label": "Strongly disagree"
    },
    {
     "id": "2",
     "label": "Disagree"
    },
    {
     "id": "3",
     "label": "Neither agree nor disagree"
    },
    {
     "id": "4",
     "label": "Agree"
    },
    {
     "id": "5",
     "label": "Strongly agree"
    }
   ],
   "items": [
    {
     "id": "8.1",
     "label": "I can report a safety concern without fear of losing my job."
    },
    {
     "id": "8.2",
     "label": "I can pause work for safety without fear of being penalized."
    },
    {
     "id": "8.3",
     "label": "My team hears what was done about the concerns we reported."
    },
    {
     "id": "8.4",
     "label": "Someone checks that I can do a task safely before I work on my own."
    },
    {
     "id": "8.5",
     "label": "Senior leaders make sure we have the equipment to work safely."
    },
    {
     "id": "8.6",
     "label": "My supervisor follows the safety procedures our team uses."
    }
   ]
  },
  {
   "id": "X3",
   "page": 8,
   "type": "likert",
   "prompt": "Think about working with other organizations here.",
   "help": "",
   "required": false,
   "condition": {
    "question": "A4",
    "operator": "eq",
    "value": "yes"
   },
   "choices": [
    {
     "id": "1",
     "label": "Strongly disagree"
    },
    {
     "id": "2",
     "label": "Disagree"
    },
    {
     "id": "3",
     "label": "Neither agree nor disagree"
    },
    {
     "id": "4",
     "label": "Agree"
    },
    {
     "id": "5",
     "label": "Strongly agree"
    }
   ],
   "items": [
    {
     "id": "8.7",
     "label": "When a hazard involves two organizations, I know which one should act next."
    }
   ]
  },
  {
   "id": "M4",
   "page": 9,
   "type": "likert",
   "prompt": "How much do you agree with each statement?",
   "help": "",
   "required": false,
   "choices": [
    {
     "id": "1",
     "label": "Strongly disagree"
    },
    {
     "id": "2",
     "label": "Disagree"
    },
    {
     "id": "3",
     "label": "Neither agree nor disagree"
    },
    {
     "id": "4",
     "label": "Agree"
    },
    {
     "id": "5",
     "label": "Strongly agree"
    }
   ],
   "items": [
    {
     "id": "9.1",
     "label": "My team has a say in changes to our safety procedures."
    },
    {
     "id": "9.2",
     "label": "I know how to report a near miss at this airport."
    },
    {
     "id": "9.3",
     "label": "I get refresher training often enough to keep my safety skills current."
    },
    {
     "id": "9.4",
     "label": "Senior leaders follow the safety rules when they visit our work areas."
    },
    {
     "id": "9.5",
     "label": "When work gets busy, my supervisor gives me time to follow safety procedures."
    },
    {
     "id": "9.6",
     "label": "My employer looks into what led to a safety problem."
    }
   ]
  },
  {
   "id": "X4",
   "page": 9,
   "type": "likert",
   "prompt": "Think about working with other organizations here.",
   "help": "",
   "required": false,
   "condition": {
    "question": "A4",
    "operator": "eq",
    "value": "yes"
   },
   "choices": [
    {
     "id": "1",
     "label": "Strongly disagree"
    },
    {
     "id": "2",
     "label": "Disagree"
    },
    {
     "id": "3",
     "label": "Neither agree nor disagree"
    },
    {
     "id": "4",
     "label": "Agree"
    },
    {
     "id": "5",
     "label": "Strongly agree"
    }
   ],
   "items": [
    {
     "id": "9.7",
     "label": "After fixing a shared hazard, our organizations check together that the fix worked."
    }
   ]
  },
  {
   "id": "M5",
   "page": 10,
   "type": "likert",
   "prompt": "How much do you agree with each statement?",
   "help": "",
   "required": false,
   "choices": [
    {
     "id": "1",
     "label": "Strongly disagree"
    },
    {
     "id": "2",
     "label": "Disagree"
    },
    {
     "id": "3",
     "label": "Neither agree nor disagree"
    },
    {
     "id": "4",
     "label": "Agree"
    },
    {
     "id": "5",
     "label": "Strongly agree"
    }
   ],
   "items": [
    {
     "id": "10.1",
     "label": "I trust my employer to protect my identity when I make a confidential report."
    },
    {
     "id": "10.2",
     "label": "My training explains my role in the airport’s safety management system (SMS)."
    },
    {
     "id": "10.3",
     "label": "Senior leaders check whether a safety fix solved the problem."
    },
    {
     "id": "10.4",
     "label": "My supervisor shows me how to correct an unsafe practice."
    },
    {
     "id": "10.5",
     "label": "My employer applies safety rules consistently to people doing the same work."
    },
    {
     "id": "10.6",
     "label": "People on my team speak up when they see someone working unsafely."
    }
   ]
  },
  {
   "id": "X5",
   "page": 10,
   "type": "likert",
   "prompt": "Think about working with other organizations here.",
   "help": "",
   "required": false,
   "condition": {
    "question": "A4",
    "operator": "eq",
    "value": "yes"
   },
   "choices": [
    {
     "id": "1",
     "label": "Strongly disagree"
    },
    {
     "id": "2",
     "label": "Disagree"
    },
    {
     "id": "3",
     "label": "Neither agree nor disagree"
    },
    {
     "id": "4",
     "label": "Agree"
    },
    {
     "id": "5",
     "label": "Strongly agree"
    }
   ],
   "items": [
    {
     "id": "10.7",
     "label": "I trust other organizations here to tell us about hazards that affect our work."
    }
   ]
  }
 ]
};
const feedbackPrompts = [
  [
    "Airport category",
    "How did you choose an airport category? If you tried the FAA link, what was hard to find? Was it clear how to continue without looking up the airport?"
  ],
  [
    "Organization, work level and activities",
    "Could you choose your organization type, work level and all your activities? If you saw the Other activity box, was it clear what you could safely enter?"
  ],
  [
    "Program role",
    "How does working for the airport operator differ from having responsibility for its airport-wide safety program? Did the questions that followed fit your duties?"
  ],
  [
    "Tracking workers’ views",
    "If asked about tracking workers’ views, how did you distinguish having a tool from using it? Could you choose the help you needed even if you had no tool?"
  ],
  [
    "Priorities and safety messages",
    "Was it easy to choose up to two priorities? If you received a safety message but did not know why, which answer fit? Did the follow-up questions make sense?"
  ],
  [
    "Safety climate statements",
    "Which statements were difficult to judge? Could you distinguish senior leaders from direct supervisors? Was it clear when to use the middle answer and when to leave a statement blank?"
  ],
  [
    "Working with other organizations",
    "What counted as working with another organization? Did you include routine coordination? If you saw statements about cooperation, did they fit your work?"
  ],
  [
    "Time, privacy and navigation",
    "About how long did the survey take? What was hard to use on your device? Was it clear which questions you could skip, who could see answers and when you could stop?"
  ]
];
