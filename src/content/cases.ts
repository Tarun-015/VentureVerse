// Edit this file to add or change cases. Keep ids stable once students have submitted answers.
// referenceNotes are read only by the AI evaluator on the server and are never sent to the browser.
import type { Case } from './types';

export const CASES: Case[] = [
  {
    "id": "tiffin-churn",
    "domain": "Marketing",
    "level": "Easy",
    "minutes": 25,
    "title": "Tiffin Tales: subscribers keep leaving",
    "brief": "Tiffin Tales delivers home-style weekday lunches to office workers in Pune on monthly subscriptions at ₹3,000 a month. It has grown on Instagram ads and referral codes, but the founder notices the subscriber count has stalled even though new sign-ups are steady.",
    "constraints": [
      "Marketing budget is fixed at ₹1.5 lakh a month.",
      "The kitchen can serve at most 900 subscribers.",
      "The founder wants a plan she can start within 2 weeks."
    ],
    "table": {
      "head": [
        "Month",
        "New subscribers",
        "Cancelled",
        "Active at month end",
        "Ad spend (₹)"
      ],
      "rows": [
        [
          "Jul",
          "210",
          "95",
          "640",
          "1,50,000"
        ],
        [
          "Aug",
          "205",
          "140",
          "705",
          "1,50,000"
        ],
        [
          "Sep",
          "198",
          "170",
          "733",
          "1,50,000"
        ],
        [
          "Oct",
          "214",
          "205",
          "742",
          "1,50,000"
        ]
      ]
    },
    "extra": "Exit survey (Oct, 120 replies): 41% “menu feels repetitive”, 27% “late delivery”, 18% “moving or changing job”, 14% “price”.",
    "question": "Why has growth stalled, and what should Tiffin Tales do in the next 60 days?",
    "referenceNotes": "Monthly churn is rising (cancellations as a share of the month’s starting base: about 22% in Aug, 24% in Sep, 28% in Oct); acquisition is flat, so retention is the lever, not more ads. Exit data points to menu variety and delivery reliability (68% combined, both fixable); price is a minor reason. Strong answers compute churn, separate controllable from uncontrollable reasons, propose menu rotation or choice and delivery fixes within budget, may shift some ad money to retention, set a measurable churn target, and note the 120-reply survey may be biased."
  },
  {
    "id": "printpal-machine",
    "domain": "Finance",
    "level": "Easy",
    "minutes": 20,
    "title": "PrintPal: buy a second printer?",
    "brief": "PrintPal runs a print shop inside a university campus. During exam weeks the queue reaches 40 minutes and students leave. The owner can buy a second high-speed printer for ₹2,40,000, or lease one for ₹9,000 a month with a 12-month minimum.",
    "constraints": [
      "Owner has ₹3,00,000 in savings and wants to keep at least ₹1,00,000 as a buffer.",
      "Each page earns ₹1.20 after paper and toner.",
      "The campus is closed for 2 months a year."
    ],
    "table": {
      "head": [
        "Period",
        "Pages per month now",
        "Pages lost to queues (estimate)"
      ],
      "rows": [
        [
          "Exam months (4 a year)",
          "1,60,000",
          "45,000"
        ],
        [
          "Normal months (6 a year)",
          "70,000",
          "5,000"
        ],
        [
          "Closed (2 a year)",
          "0",
          "0"
        ]
      ]
    },
    "extra": "A second printer would recover most of the lost pages. Maintenance for an owned printer is about ₹2,000 a month.",
    "question": "Should PrintPal buy, lease or do neither? Show the numbers behind your recommendation.",
    "referenceNotes": "Recovered pages a year ≈ 4×45,000 + 6×5,000 = 2,10,000 → ≈ ₹2,52,000 contribution. Buying: ₹2,40,000 plus about ₹24,000 maintenance; pays back in about a year but leaves ₹60,000 cash, below the ₹1 lakh buffer. Leasing: ₹1,08,000 a year, net gain about ₹1,44,000, no buffer problem. Strong answers compute both, respect the buffer constraint (favouring lease or a deferred purchase), question the lost-pages estimate, and consider cheaper fixes such as online pre-orders to smooth the queue."
  },
  {
    "id": "studynest-feature",
    "domain": "Product",
    "level": "Medium",
    "minutes": 35,
    "title": "StudyNest: which feature next?",
    "brief": "StudyNest is a study-planner app for college students with 48,000 sign-ups and 9,500 weekly active users. The team of 4 engineers can build one major feature this quarter. Leadership is split between a group-study room, an AI doubt-solver, and a streak and rewards system.",
    "constraints": [
      "One quarter, 4 engineers.",
      "The AI doubt-solver would add about ₹2 lakh a month in model costs at current usage.",
      "Goal set by investors: raise 4-week retention from 22% to 30%."
    ],
    "table": {
      "head": [
        "Signal",
        "Group study",
        "AI doubt-solver",
        "Streaks"
      ],
      "rows": [
        [
          "Feature requests (last 90 days)",
          "310",
          "520",
          "90"
        ],
        [
          "Users who study with friends weekly (survey, n=800)",
          "46%",
          "—",
          "—"
        ],
        [
          "4-week retention of users who joined a study group via WhatsApp link",
          "41%",
          "—",
          "—"
        ],
        [
          "Competitor apps offering it",
          "1 of 5",
          "4 of 5",
          "3 of 5"
        ],
        [
          "Engineering estimate",
          "10 weeks",
          "8 weeks",
          "3 weeks"
        ]
      ]
    },
    "extra": "Users who already use the existing shared-calendar feature retain at 35% after 4 weeks.",
    "question": "Which feature should StudyNest build this quarter, and how will you know it worked?",
    "referenceNotes": "Goal is retention, not requests. Social signals (41% retention via groups, 35% for shared calendar) point to group study despite fewer requests; AI doubt-solver is most requested but crowded (4 of 5 competitors) and costly; streaks are cheap but weakly evidenced. Strong answers tie the choice to the retention goal, read requests as a biased signal, consider shipping streaks alongside or a thin group-study version first, define a measurable experiment (cohort retention, A/B), and note survey and correlation-versus-causation limits."
  },
  {
    "id": "quickkart-stockouts",
    "domain": "Operations",
    "level": "Medium",
    "minutes": 35,
    "title": "QuickKart: stock-outs at the dark store",
    "brief": "QuickKart promises 15-minute grocery delivery from small “dark stores”. Its Koramangala store has the most orders in Bengaluru but also the most cancelled orders, mostly because items are out of stock. Replenishment trucks come once a day at 6 a.m.",
    "constraints": [
      "The store has no space for more shelves.",
      "A second daily truck costs ₹4,500 a day.",
      "Cancellations above 6% trigger a penalty in the city manager’s targets."
    ],
    "table": {
      "head": [
        "Category",
        "Share of orders",
        "Stock-out rate",
        "Shelf space used",
        "Shelf life"
      ],
      "rows": [
        [
          "Milk and bread",
          "34%",
          "11%",
          "8%",
          "1–3 days"
        ],
        [
          "Fruit and vegetables",
          "22%",
          "9%",
          "15%",
          "2–5 days"
        ],
        [
          "Snacks and drinks",
          "25%",
          "2%",
          "45%",
          "Months"
        ],
        [
          "Household",
          "12%",
          "1%",
          "24%",
          "Months"
        ],
        [
          "Other",
          "7%",
          "3%",
          "8%",
          "Varies"
        ]
      ]
    },
    "extra": "Current cancellation rate: 8.4%. Average order value ₹420; average margin 18%. About 70% of milk and bread stock-outs happen after 5 p.m.",
    "question": "How should QuickKart cut cancellations below 6% at this store?",
    "referenceNotes": "Short-shelf-life items drive stock-outs (milk/bread 34% of orders at 11% stock-out, yet only 8% of space) while long-life snacks hog 45% of space at 2% stock-out. Rebalance space; evening stock-outs suggest an afternoon top-up, and the truck cost (₹4,500/day) can be weighed against saved orders (each cancelled order loses about ₹76 margin, so about 60 saved orders a day breaks even). Strong answers quantify this, use the 5 p.m. pattern, propose substitution prompts, and note demand forecasting and waste risk from overstocking perishables."
  },
  {
    "id": "carecall-attrition",
    "domain": "HR",
    "level": "Medium",
    "minutes": 30,
    "title": "CareCall: the support team keeps quitting",
    "brief": "CareCall runs a 40-person customer-support team for an insurance company. Annual attrition is 62%, and each departure costs about ₹85,000 in hiring and training. Most leavers had worked under 6 months.",
    "constraints": [
      "Salary increases are capped at 8% this year.",
      "The client contract requires 90% of calls answered within 60 seconds.",
      "Night shifts cannot be removed."
    ],
    "table": {
      "head": [
        "Team",
        "Headcount",
        "Leavers (12 months)",
        "Night shifts per month",
        "Avg. tenure of leavers"
      ],
      "rows": [
        [
          "Team A (lead: Ravi)",
          "14",
          "5",
          "6",
          "9 months"
        ],
        [
          "Team B (lead: Meera)",
          "13",
          "11",
          "10",
          "4 months"
        ],
        [
          "Team C (lead: Joseph)",
          "13",
          "9",
          "6",
          "5 months"
        ]
      ]
    },
    "extra": "Exit interviews mention unpredictable rosters (Team B and C), “no one trained me properly” (Team B), and pay (all teams).",
    "question": "What is driving attrition, and what would you change first?",
    "referenceNotes": "Attrition is uneven: Team B (85%) and C (69%) vs A (36%); early tenure points to onboarding and rostering, not only pay. Team B also carries more night shifts. 25 leavers × ₹85,000 ≈ ₹21 lakh a year. Strong answers compare teams, separate pay (capped) from fixable causes (roster predictability, fair night-shift rotation, structured onboarding, lead coaching), quantify savings, protect the 60-second service level during changes, and note small samples."
  },
  {
    "id": "greenride-expansion",
    "domain": "Strategy",
    "level": "Hard",
    "minutes": 45,
    "title": "GreenRide: second city or go deeper?",
    "brief": "GreenRide rents e-scooters by the minute in Indore and has just raised ₹12 crore. The board wants growth. Option one: launch in Bhopal. Option two: deepen Indore with subscription plans for daily commuters and a partnership with two large colleges.",
    "constraints": [
      "Runway must stay above 18 months.",
      "Each new city needs about ₹5 crore in scooters and set-up.",
      "The operations team is 22 people, all in Indore."
    ],
    "table": {
      "head": [
        "Metric (Indore, last quarter)",
        "Value"
      ],
      "rows": [
        [
          "Monthly rides",
          "1,85,000"
        ],
        [
          "Revenue per ride",
          "₹38"
        ],
        [
          "Contribution margin per ride",
          "₹6"
        ],
        [
          "Scooter utilisation",
          "3.1 rides per scooter per day"
        ],
        [
          "Share of rides by repeat riders (5+ rides a month)",
          "64%"
        ],
        [
          "Monthly cash burn",
          "₹42 lakh"
        ],
        [
          "Bhopal survey: would try e-scooters",
          "38% of 600 respondents"
        ]
      ]
    },
    "extra": "A rival, ZipZap, is rumoured to be launching in Bhopal next quarter.",
    "question": "What should GreenRide do with the money over the next 12 months, and why?",
    "referenceNotes": "Unit economics are thin (₹6 contribution per ride) and burn is ₹42 lakh/month; ₹12 crore with current burn gives about 28 months, and a ₹5 crore city cuts runway to roughly 17 months before new burn — below the 18-month rule. Repeat riders (64%) suggest commuter subscriptions could raise utilisation and margin. Strong answers check the runway maths, prioritise fixing unit economics in Indore, treat the Bhopal survey (stated intent) with caution, consider a staged or capital-light Bhopal test given ZipZap, and define milestones that would trigger expansion."
  },
  {
    "id": "campuscart-viability",
    "domain": "Entrepreneurship",
    "level": "Easy",
    "minutes": 25,
    "title": "CampusCart: late-night snacks, real business?",
    "brief": "Two students want to start CampusCart, a late-night snack delivery service for hostels at their university, using student riders paid per delivery. They plan to buy snacks from a wholesaler and resell at a margin.",
    "constraints": [
      "They can spend at most ₹60,000 a month on fixed costs (app tools, storage room, rider bonuses).",
      "The university allows deliveries only until 1 a.m.",
      "Both founders study full time."
    ],
    "table": {
      "head": [
        "Fact",
        "Value"
      ],
      "rows": [
        [
          "Students at the university",
          "12,000"
        ],
        [
          "Share living in hostels",
          "60%"
        ],
        [
          "Hostel students who ordered late-night snacks from outside at least once a week (survey of 300)",
          "45%"
        ],
        [
          "Average order value",
          "₹180"
        ],
        [
          "Gross margin on snacks",
          "22%"
        ],
        [
          "Rider cost per delivery",
          "₹25"
        ]
      ]
    },
    "extra": "A food-delivery app already serves the campus until 11 p.m. with a ₹40 delivery fee.",
    "question": "Can CampusCart cover its costs? What would have to be true, and what should the founders test first?",
    "referenceNotes": "Hostel students ≈ 7,200; weekly orderers ≈ 3,240 (survey, likely optimistic). Contribution per order = 22% × ₹180 − ₹25 = ₹14.60, so break-even needs about 4,110 orders a month (₹60,000 ÷ ₹14.60) — roughly a quarter of weekly orderers ordering about 5 times a month. Strong answers compute contribution and break-even, question the survey (“at least once” is a floor, 300 responses, self-reported), note the 11 p.m.–1 a.m. gap as the real advantage over the incumbent, consider raising order value (bundles) or a small delivery fee, and propose a cheap test such as a two-week pilot in one hostel."
  },
  {
    "id": "loomleaf-cash",
    "domain": "Finance",
    "level": "Medium",
    "minutes": 35,
    "title": "Loom & Leaf: profitable and running out of cash",
    "brief": "Loom & Leaf makes handmade cushion covers and throws. It sells online (paid immediately) and to boutique stores (paid 60 days after delivery). Sales and profits have grown for six months, but the bank balance keeps falling. Now a national retail chain offers a ₹20 lakh order, payable 90 days after delivery.",
    "constraints": [
      "The bank overdraft limit is ₹5 lakh at 14% a year.",
      "Gross margin is 40%, so the order costs about ₹12 lakh to make, paid to weavers within 30 days.",
      "The founder will not take outside investment this year."
    ],
    "table": {
      "head": [
        "Month",
        "Revenue (₹L)",
        "Profit (₹L)",
        "Cash at month end (₹L)",
        "Inventory (₹L)",
        "Receivables (₹L)"
      ],
      "rows": [
        [
          "Jul",
          "8.0",
          "0.9",
          "12.0",
          "6.0",
          "5.0"
        ],
        [
          "Aug",
          "9.5",
          "1.1",
          "10.1",
          "7.5",
          "7.0"
        ],
        [
          "Sep",
          "11.0",
          "1.3",
          "8.0",
          "9.0",
          "10.0"
        ],
        [
          "Oct",
          "12.5",
          "1.4",
          "5.9",
          "11.0",
          "13.0"
        ],
        [
          "Nov",
          "14.0",
          "1.6",
          "3.8",
          "12.5",
          "15.5"
        ],
        [
          "Dec",
          "15.0",
          "1.8",
          "2.1",
          "14.0",
          "18.0"
        ]
      ]
    },
    "extra": "Boutique stores now make up 70% of revenue, up from 40% in July. About ₹4 lakh of inventory is last season’s designs. Weavers now give 45 days’ credit, which has funded about ₹3 lakh of the stock build-up.",
    "question": "Why is Loom & Leaf running out of cash, and should it accept the retail chain’s order? On what terms?",
    "referenceNotes": "Profit over six months ≈ ₹8.1L, yet inventory rose ₹8L and receivables ₹13L: working capital absorbed more than all profit, so cash fell from ₹12L to ₹2.1L. The new order needs ~₹12L paid within 30 days but returns cash after 90 days; with ₹2.1L cash and a ₹5L overdraft the gap is about ₹5L even before normal operations. Strong answers explain the working-capital trap with numbers, do not reject the order outright but set terms (30–50% advance, shorter terms, invoice discounting, staged deliveries), free cash by clearing old stock and tightening boutique terms, compare overdraft interest with the margin, and name the risk of one large customer."
  },
  {
    "id": "fitfuel-pricing",
    "domain": "Product",
    "level": "Hard",
    "minutes": 45,
    "title": "FitFuel: should the meal-plan app add pricing tiers?",
    "brief": "FitFuel is a meal-planning app with one plan at ₹499 a month and 20,000 paying users. The product team proposes three tiers: Basic at ₹299 (no coach), Plus at ₹499 (today’s plan) and Pro at ₹999 (adds chat with a human nutrition coach). Investors want revenue growth and lower churn.",
    "constraints": [
      "A human coach costs about ₹350 per Pro user per month.",
      "Monthly churn today is 9%.",
      "The engineering team needs 6 weeks to build tiering."
    ],
    "table": {
      "head": [
        "Survey question (n = 1,200 current users)",
        "Basic ₹299",
        "Plus ₹499",
        "Pro ₹999"
      ],
      "rows": [
        [
          "“Which plan would you choose?”",
          "35%",
          "45%",
          "20%"
        ],
        [
          "Users who say they would cancel without a cheaper option",
          "—",
          "12%",
          "—"
        ],
        [
          "Users who have asked support for coach access (last 90 days)",
          "—",
          "—",
          "6% of all users"
        ]
      ]
    },
    "extra": "Users who opened the app at least 4 days a week churn at 4% a month; others churn at 15%.",
    "question": "Should FitFuel launch the three tiers? If yes, how; if not, what instead? Show the revenue and margin effect.",
    "referenceNotes": "If existing users split 35/45/20: revenue ≈ 7,000×299 + 9,000×499 + 4,000×999 ≈ ₹105.8L vs ₹99.8L today, but coach cost ≈ ₹14L makes contribution ≈ ₹91.8L — lower than today unless churn falls or new users arrive. Stated survey preference overstates Pro uptake (only 6% asked for coaches). Strong answers compute both revenue and margin, see cannibalisation from Basic, treat the 12% “would cancel” as retention upside of Basic, link churn to engagement (4% vs 15%) and propose engagement-led levers, and design a staged test (new users only, or a Pro waitlist) with clear success metrics."
  }
];
