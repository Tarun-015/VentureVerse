// Edit this file to add or change Academy resources. Each needs a unique id.
import type { Resource } from './types';

export const RESOURCES: Resource[] = [
  {
    "id": "r-mkt",
    "domain": "Marketing",
    "title": "Introduction to Marketing",
    "provider": "Wharton (Univ. of Pennsylvania) on Coursera",
    "url": "https://www.coursera.org/learn/wharton-marketing",
    "hours": 10,
    "cost": "audit",
    "format": "Video course",
    "quiz": [
      {
        "q": "A brand positioning statement mainly defines…",
        "options": [
          "The price of each product",
          "Who the brand is for and why it is the better choice for them",
          "The advertising budget",
          "The distribution channel"
        ],
        "answer": 1,
        "why": "Positioning says who the brand serves and why it beats alternatives for them."
      },
      {
        "q": "Customer lifetime value is best described as…",
        "options": [
          "Revenue from a customer’s first order",
          "The total profit a customer is expected to bring over the relationship",
          "The cost to acquire a customer",
          "The number of repeat purchases"
        ],
        "answer": 1,
        "why": "CLV is expected profit over the whole relationship, not one order."
      },
      {
        "q": "If acquisition cost is higher than lifetime value, a business should first…",
        "options": [
          "Spend more on ads to grow faster",
          "Fix retention or cut acquisition cost before scaling",
          "Raise the marketing budget for brand awareness",
          "Ignore it until it has more customers"
        ],
        "answer": 1,
        "why": "Scaling a business that loses money on each customer only grows the loss."
      }
    ]
  },
  {
    "id": "r-acc",
    "domain": "Finance",
    "title": "Introduction to Financial Accounting",
    "provider": "Wharton (Univ. of Pennsylvania) on Coursera",
    "url": "https://www.coursera.org/learn/wharton-accounting",
    "hours": 20,
    "cost": "audit",
    "format": "Video course",
    "quiz": [
      {
        "q": "Which statement shows whether a company can pay its bills this month?",
        "options": [
          "Income statement",
          "Statement of cash flows",
          "Statement of retained earnings",
          "Notes to accounts"
        ],
        "answer": 1,
        "why": "The cash flow statement shows cash in and out; profit can include sales not yet paid."
      },
      {
        "q": "A company can be profitable and still run out of cash because…",
        "options": [
          "Profit includes sales not yet collected and ignores money tied up in inventory",
          "Profit is always smaller than cash",
          "Taxes are paid before sales",
          "Depreciation is a cash cost"
        ],
        "answer": 0,
        "why": "Unpaid invoices and unsold stock tie up cash even when profit is positive."
      },
      {
        "q": "Assets = Liabilities + …",
        "options": [
          "Revenue",
          "Equity",
          "Expenses",
          "Cash"
        ],
        "answer": 1,
        "why": "The accounting equation: Assets = Liabilities + Equity."
      }
    ]
  },
  {
    "id": "r-fin",
    "domain": "Finance",
    "title": "Finance Theory I (15.401)",
    "provider": "MIT OpenCourseWare",
    "url": "https://ocw.mit.edu/courses/15-401-finance-theory-i-fall-2008/",
    "hours": 40,
    "cost": "free",
    "format": "Lectures, notes, problem sets",
    "quiz": [
      {
        "q": "₹1,00,000 received a year from now is worth less than ₹1,00,000 today mainly because…",
        "options": [
          "Of inflation only",
          "Money today can be invested to earn a return",
          "Banks charge fees",
          "Taxes rise every year"
        ],
        "answer": 1,
        "why": "Money available now can earn a return, so it is worth more than the same sum later."
      },
      {
        "q": "A project should usually be accepted if its NPV is…",
        "options": [
          "Positive",
          "Negative",
          "Equal to its cost",
          "Larger than last year’s profit"
        ],
        "answer": 0,
        "why": "Positive NPV means the project earns more than its cost of capital."
      },
      {
        "q": "Diversification reduces which kind of risk?",
        "options": [
          "Market-wide risk",
          "Company-specific risk",
          "Interest-rate risk only",
          "All risk completely"
        ],
        "answer": 1,
        "why": "Holding many assets averages away risks specific to one company."
      }
    ]
  },
  {
    "id": "r-str",
    "domain": "Strategy",
    "title": "Foundations of Business Strategy",
    "provider": "Darden (Univ. of Virginia) on Coursera",
    "url": "https://www.coursera.org/learn/uva-darden-strategy101",
    "hours": 9,
    "cost": "audit",
    "format": "Video course",
    "quiz": [
      {
        "q": "Porter’s Five Forces is used to assess…",
        "options": [
          "A team’s motivation",
          "How attractive an industry is to compete in",
          "A product’s usability",
          "A company’s tax position"
        ],
        "answer": 1,
        "why": "Five Forces judge how much profit an industry structure allows."
      },
      {
        "q": "A cost-leadership position is hardest to defend when…",
        "options": [
          "Rivals can buy the same inputs at the same price",
          "The firm has scale advantages",
          "Customers are price sensitive",
          "The firm owns its supply"
        ],
        "answer": 0,
        "why": "If rivals get the same costs, there is no lasting cost advantage to defend."
      },
      {
        "q": "In a SWOT, “a competitor is cutting prices” is a…",
        "options": [
          "Strength",
          "Weakness",
          "Opportunity",
          "Threat"
        ],
        "answer": 3,
        "why": "External and harmful to you: a threat."
      }
    ]
  },
  {
    "id": "r-pm",
    "domain": "Product",
    "title": "Digital Product Management: Modern Fundamentals",
    "provider": "Darden (Univ. of Virginia) on Coursera",
    "url": "https://www.coursera.org/learn/uva-darden-digital-product-management",
    "hours": 11,
    "cost": "audit",
    "format": "Video course",
    "quiz": [
      {
        "q": "Before building a feature, a product manager should first…",
        "options": [
          "Write the full specification",
          "State the user problem and how success will be measured",
          "Estimate engineering cost",
          "Design the screens"
        ],
        "answer": 1,
        "why": "Start from the user problem and a success measure; solutions come after."
      },
      {
        "q": "A good product hypothesis is…",
        "options": [
          "Broad and inspiring",
          "Specific and testable with a clear pass or fail signal",
          "Approved by the CEO",
          "Based on competitor features"
        ],
        "answer": 1,
        "why": "A hypothesis is useful only if a test can prove it wrong."
      },
      {
        "q": "Retention is usually a better signal of product-market fit than sign-ups because…",
        "options": [
          "It is easier to measure",
          "It shows people keep getting value after trying the product",
          "Investors prefer it",
          "It is always higher"
        ],
        "answer": 1,
        "why": "Sign-ups show curiosity; retention shows lasting value."
      }
    ]
  },
  {
    "id": "r-ops",
    "domain": "Operations",
    "title": "Operations Management: Organization and Analysis",
    "provider": "Univ. of Illinois on Coursera",
    "url": "https://www.coursera.org/learn/operations-management-organization-and-analysis",
    "hours": 10,
    "cost": "audit",
    "format": "Video course",
    "quiz": [
      {
        "q": "The bottleneck in a process is the step with…",
        "options": [
          "The most workers",
          "The lowest capacity",
          "The highest cost",
          "The most errors"
        ],
        "answer": 1,
        "why": "A process can only flow as fast as its slowest step."
      },
      {
        "q": "Holding more safety stock mainly trades…",
        "options": [
          "Lower stock-outs for higher holding cost",
          "Higher price for lower demand",
          "Faster delivery for lower quality",
          "Lower rent for higher wages"
        ],
        "answer": 0,
        "why": "Extra stock prevents stock-outs but costs money to hold and can spoil."
      },
      {
        "q": "Little’s Law links inventory, throughput and…",
        "options": [
          "Price",
          "Flow time",
          "Quality",
          "Headcount"
        ],
        "answer": 1,
        "why": "Little’s Law: inventory = throughput × flow time."
      }
    ]
  },
  {
    "id": "r-hr",
    "domain": "HR",
    "title": "Managing Talent",
    "provider": "Univ. of Michigan on Coursera",
    "url": "https://www.coursera.org/learn/managing-talent",
    "hours": 14,
    "cost": "audit",
    "format": "Video course",
    "quiz": [
      {
        "q": "Structured interviews predict job performance better than unstructured ones mainly because…",
        "options": [
          "They are shorter",
          "Every candidate is assessed on the same job-related questions",
          "They are friendlier",
          "They need no training"
        ],
        "answer": 1,
        "why": "Same job-related questions for everyone make answers comparable."
      },
      {
        "q": "High early attrition (in the first 90 days) most often points to problems with…",
        "options": [
          "Salary bands",
          "Hiring fit and onboarding",
          "Retirement plans",
          "Office location"
        ],
        "answer": 1,
        "why": "Leaving within 90 days usually means a bad fit or a poor start."
      },
      {
        "q": "Good performance feedback is…",
        "options": [
          "Saved for the annual review",
          "Specific, timely and about behaviour",
          "Mostly about personality",
          "Given only when something goes wrong"
        ],
        "answer": 1,
        "why": "Feedback works when it is specific, prompt and about what someone did."
      }
    ]
  },
  {
    "id": "r-ent",
    "domain": "Entrepreneurship",
    "title": "New Enterprises (15.390)",
    "provider": "MIT OpenCourseWare",
    "url": "https://ocw.mit.edu/courses/15-390-new-enterprises-spring-2013/",
    "hours": 30,
    "cost": "free",
    "format": "Lectures, assignments",
    "quiz": [
      {
        "q": "A beachhead market is…",
        "options": [
          "The largest market available",
          "A small, specific first market you can win and use as a base",
          "The market your competitor leads",
          "An overseas market"
        ],
        "answer": 1,
        "why": "Win a narrow first market, then expand from it."
      },
      {
        "q": "Defining a target customer persona helps a startup…",
        "options": [
          "Raise prices",
          "Make focused product and sales decisions",
          "Avoid all competition",
          "Skip customer interviews"
        ],
        "answer": 1,
        "why": "A clear persona focuses product and sales decisions."
      },
      {
        "q": "Top-down market sizing alone is risky because…",
        "options": [
          "It is too slow",
          "It can overstate the customers you can realistically reach",
          "Investors dislike numbers",
          "It ignores competitors’ names"
        ],
        "answer": 1,
        "why": "Top-down numbers overstate the customers you can actually reach."
      }
    ]
  },
  {
    "id": "r-fm",
    "domain": "Finance",
    "title": "Financial Markets",
    "provider": "Yale University on Coursera",
    "url": "https://www.coursera.org/learn/financial-markets-global",
    "hours": 33,
    "cost": "audit",
    "format": "Video course",
    "quiz": [
      {
        "q": "Insurance and diversification both work by…",
        "options": [
          "Removing all risk",
          "Pooling and spreading risks across many parties",
          "Raising prices",
          "Borrowing more"
        ],
        "answer": 1,
        "why": "Pooling spreads risk so no single party carries all of it."
      },
      {
        "q": "A bond’s price usually falls when market interest rates…",
        "options": [
          "Fall",
          "Rise",
          "Stay flat",
          "Are negative"
        ],
        "answer": 1,
        "why": "New bonds pay more, so older lower-coupon bonds are worth less."
      },
      {
        "q": "Leverage magnifies…",
        "options": [
          "Only gains",
          "Only losses",
          "Both gains and losses",
          "Neither"
        ],
        "answer": 2,
        "why": "Borrowed money scales returns in both directions."
      }
    ]
  },
  {
    "id": "r-dmkt",
    "domain": "Marketing",
    "title": "Marketing in a Digital World",
    "provider": "Univ. of Illinois on Coursera",
    "url": "https://www.coursera.org/learn/marketing-digital",
    "hours": 29,
    "cost": "audit",
    "format": "Video course",
    "quiz": [
      {
        "q": "Digital tools shift some marketing power to customers mainly by…",
        "options": [
          "Lowering ad prices",
          "Letting them create, review and share content about products",
          "Removing competition",
          "Banning TV ads"
        ],
        "answer": 1,
        "why": "Reviews, sharing and co-creation give customers a louder voice."
      },
      {
        "q": "A freemium model earns money by…",
        "options": [
          "Charging everyone a small fee",
          "Converting a share of free users to paid features",
          "Selling user data",
          "Advertising only"
        ],
        "answer": 1,
        "why": "Free use builds reach; a minority pays for premium value."
      },
      {
        "q": "The most useful first metric for a paid social campaign is usually…",
        "options": [
          "Likes",
          "Cost per acquired customer",
          "Follower count",
          "Impressions"
        ],
        "answer": 1,
        "why": "Acquisition cost ties spend to business outcomes."
      }
    ]
  },
  {
    "id": "r-strm",
    "domain": "Strategy",
    "title": "Strategic Management I (15.902)",
    "provider": "MIT OpenCourseWare",
    "url": "https://ocw.mit.edu/courses/15-902-strategic-management-i-fall-2006/",
    "hours": 30,
    "cost": "free",
    "format": "Lecture notes, cases",
    "quiz": [
      {
        "q": "The resource-based view says lasting advantage comes from…",
        "options": [
          "Industry growth",
          "Resources that are valuable, rare and hard to copy",
          "Low prices",
          "Large ad budgets"
        ],
        "answer": 1,
        "why": "Advantage lasts when rivals cannot easily get or copy the resource."
      },
      {
        "q": "Customer segmentation helps strategy by…",
        "options": [
          "Treating all customers the same",
          "Matching value propositions to groups with different needs",
          "Reducing headcount",
          "Avoiding pricing decisions"
        ],
        "answer": 1,
        "why": "Different needs call for different offers."
      },
      {
        "q": "Corporate strategy, as opposed to business strategy, mainly decides…",
        "options": [
          "Which businesses the firm competes in",
          "The colour of the logo",
          "Weekly sales targets",
          "Office layout"
        ],
        "answer": 0,
        "why": "Corporate strategy is about the portfolio of businesses."
      }
    ]
  },
  {
    "id": "r-opss",
    "domain": "Operations",
    "title": "Operations Strategy (15.769)",
    "provider": "MIT OpenCourseWare",
    "url": "https://ocw.mit.edu/courses/15-769-operations-strategy-fall-2010/",
    "hours": 30,
    "cost": "free",
    "format": "Lecture notes, cases",
    "quiz": [
      {
        "q": "Operations becomes a source of competitive advantage when…",
        "options": [
          "It copies competitors",
          "Its capabilities are aligned with the business strategy and hard to imitate",
          "It has the newest machines",
          "It is outsourced"
        ],
        "answer": 1,
        "why": "Alignment plus hard-to-copy capability creates advantage."
      },
      {
        "q": "Adding capacity ahead of demand is a bet that…",
        "options": [
          "Demand will grow enough to use it",
          "Costs will fall",
          "Competitors will exit",
          "Prices will drop"
        ],
        "answer": 0,
        "why": "Lead capacity pays only if demand arrives."
      },
      {
        "q": "A make-or-buy decision should weigh cost and…",
        "options": [
          "Only cost",
          "Control over critical capabilities",
          "The supplier’s logo",
          "Office space"
        ],
        "answer": 1,
        "why": "Outsourcing a core capability can weaken your position."
      }
    ]
  },
  {
    "id": "r-hrm",
    "domain": "HR",
    "title": "Preparing to Manage Human Resources",
    "provider": "Univ. of Minnesota on Coursera",
    "url": "https://www.coursera.org/learn/managing-human-resources",
    "hours": 19,
    "cost": "audit",
    "format": "Video course",
    "quiz": [
      {
        "q": "People work for money and for…",
        "options": [
          "Nothing else",
          "Non-monetary reasons such as meaning, growth and belonging",
          "Only job titles",
          "Free lunch only"
        ],
        "answer": 1,
        "why": "Pay matters, but so do intrinsic and social motives."
      },
      {
        "q": "An HR strategy should fit…",
        "options": [
          "The CEO’s preferences only",
          "The organisation’s strategy and environment",
          "What competitors post online",
          "Last year’s budget"
        ],
        "answer": 1,
        "why": "HR choices work when they support the business strategy."
      },
      {
        "q": "Paying for performance can backfire when…",
        "options": [
          "Goals are clear",
          "The measured target is easy to game",
          "Work is measurable",
          "Teams agree on goals"
        ],
        "answer": 1,
        "why": "People optimise what is measured, even when it misses the point."
      }
    ]
  },
  {
    "id": "r-yc",
    "domain": "Entrepreneurship",
    "title": "Startup School",
    "provider": "Y Combinator",
    "url": "https://www.startupschool.org/",
    "hours": 14,
    "cost": "free",
    "format": "Video lessons",
    "quiz": [
      {
        "q": "Early-stage founders are usually advised to…",
        "options": [
          "Build for a year before talking to users",
          "Talk to users and launch something small quickly",
          "Raise money first",
          "Hire a large team"
        ],
        "answer": 1,
        "why": "Fast contact with real users is the quickest way to learn."
      },
      {
        "q": "“Do things that don’t scale” means…",
        "options": [
          "Avoid automation forever",
          "Do manual work early to win and understand first users",
          "Stay small",
          "Ignore growth"
        ],
        "answer": 1,
        "why": "Manual effort early teaches you what to build."
      },
      {
        "q": "A good early growth target is…",
        "options": [
          "Total sign-ups ever",
          "A steady weekly growth rate in a key metric",
          "Social media followers",
          "Press mentions"
        ],
        "answer": 1,
        "why": "Weekly growth in a real metric shows momentum."
      }
    ]
  }
];
