const va = 'https://www.va.gov';
const overview = `${va}/disability/how-to-file-claim/evidence-needed/`;
const buddy = `${va}/forms/21-10210/`;
const cfr = 'https://www.ecfr.gov/current/title-38/chapter-I/part-3';

export const evidenceTopics = [
  {
    id: 'direct',
    title: 'First claim or a new condition directly related to service',
    takeaway: 'Show a current disability, what happened in service, and how the two are connected.',
    details: [
      'A diagnosis or medical evaluation can document the current disability. Service treatment notes, personnel records, and statements from people with firsthand knowledge can help document the event, injury, or illness.',
      'VA usually relies on medical records or a clinician’s opinion for the connection to service. The evidence needed depends on the condition. Guard and Reserve claims can also turn on the type of duty when the event occurred.',
    ],
    links: [['VA evidence requirements', overview], ['VA disability eligibility', `${va}/disability/eligibility/`]],
  },
  {
    id: 'presumptive',
    title: 'Presumptive conditions and toxic exposure',
    takeaway: 'For a covered condition and qualifying service, VA presumes the connection to service.',
    details: [
      'Evidence still needs to show your condition and that you meet the specific presumption’s rules. Medical records can show a diagnosis and severity. Service records can show where and when you served.',
      'The rules can depend on the diagnosis, location, service dates, or when the condition appeared. Use VA’s list for the specific exposure or condition. If a rule changed after a denial, check the Supplemental Claim guidance.',
    ],
    links: [['VA toxic exposure conditions', `${va}/disability/eligibility/hazardous-materials-exposure/`], ['PACT Act benefits', `${va}/resources/the-pact-act-and-your-va-benefits/`], ['Supplemental Claims', `${va}/decision-reviews/supplemental-claim/`]],
  },
  {
    id: 'missing',
    title: 'Missing records or no records to attach yet',
    takeaway: 'A standard claim lets you identify evidence so VA can help obtain it.',
    details: [
      'Give VA enough detail to find the records, such as the unit, facility, and approximate dates. VA can request relevant federal records and make reasonable efforts to get private records you authorize. Use both release forms below when asking VA to request non-VA medical records.',
      'If records are unavailable, look for other evidence of what actually happened, such as witness statements, treatment soon after service, or surviving unit or personnel records. VA may schedule an exam when the claim meets the requirements for one.',
      'If the 1973 National Personnel Records Center fire affected your records, VA has a reconstruction process using NA Form 13055 and substitute records.',
    ],
    links: [['How a standard claim works', `${va}/disability/how-to-file-claim/evidence-needed/standard-claims/`], ['VA duty to assist', `${va}/resources/vas-duty-to-assist/`], ['Release forms 21-4142', `${va}/forms/21-4142/`], ['Form 21-4142a', `${va}/forms/21-4142a/`], ['Reconstruct fire-damaged records', `${va}/records/get-military-service-records/reconstruct-records/`]],
  },
  {
    id: 'lay',
    title: 'Buddy statements and symptoms people observed',
    takeaway: 'Your statement or a witness’s account can fill gaps about things they personally observed.',
    details: [
      'Write what the person saw, heard, or experienced, roughly when it happened, and how the person knows. A spouse, friend, or fellow service member might describe changes they observed, such as difficulty walking or changes in sleep.',
      'VA considers these statements with the rest of the evidence. A medical diagnosis or opinion may still be needed when the issue requires medical expertise.',
    ],
    links: [['VA lay witness form 21-10210', buddy], ['Medical and lay evidence rules', `${cfr}/subpart-A/section-3.159`]],
  },
  {
    id: 'secondary',
    title: 'A secondary disability',
    takeaway: 'Show the new disability and its connection to a disability VA already recognizes as service connected.',
    details: [
      'A secondary disability can result from the existing service-connected condition or be worsened by it. VA usually uses medical records or an opinion to establish how the conditions are related.',
      'If the claim is based on an existing service-connected condition making another condition worse, the regulation calls for medical evidence to establish the baseline severity of the other condition.',
    ],
    links: [['VA evidence by claim type', overview], ['Secondary connection and aggravation rule', `${cfr}/subpart-A/section-3.310`]],
  },
  {
    id: 'increase',
    title: 'A rating increase for a service-connected disability',
    takeaway: 'The focus is on current severity because VA has already established the service connection.',
    details: [
      'Recent treatment records or an evaluation can show how the disability has worsened. Your statement or a witness statement can explain observable changes and their effect on daily life.',
      'VA may use a claim exam to assess the current severity. The kinds of evidence that matter depend on the disability and its rating criteria.',
    ],
    links: [['Evidence for an increased claim', overview], ['What to expect at a VA claim exam', `${va}/resources/va-claim-exam/`]],
  },
  {
    id: 'ptsd',
    title: 'PTSD, combat, or fear of hostile activity',
    takeaway: 'PTSD claims generally require a medical diagnosis, a link to an in-service stressor, and evidence the stressor occurred.',
    details: [
      'For a qualifying combat-related stressor consistent with your service, your own account can establish that the event happened if there is no clear and convincing evidence to the contrary.',
      'A similar rule can apply to fear of hostile military or terrorist activity. A VA or VA-contracted psychiatrist or psychologist must make the required findings about the stressor and symptoms, and the rule’s service-consistency and contrary-evidence conditions apply.',
      'Other stressors generally need credible supporting evidence. VA’s Form 21-0781 page explains how to share details that can help VA identify records, including when the online claim already asks for those details.',
    ],
    links: [['VA PTSD compensation guidance', `${va}/disability/eligibility/ptsd/`], ['PTSD stressor evidence rule', `${cfr}/subpart-A/section-3.304#p-3.304(f)`], ['VA Form 21-0781', `${va}/forms/21-0781/`]],
  },
  {
    id: 'mst',
    title: 'Military sexual trauma or other personal assault',
    takeaway: 'For PTSD based on personal assault, evidence outside the service record can help corroborate what happened.',
    details: [
      'A formal report is one possible source. VA can also consider accounts from people you told, counseling or medical records, and signs of changes afterward, such as a transfer request or a change in work performance.',
      'VA’s MST page explains which evidence it considers for PTSD and other claims, and how to reach a VA coordinator. Compensation concerns a health condition caused or worsened by the trauma.',
    ],
    links: [['VA MST claim evidence and coordinator', `${va}/resources/military-sexual-trauma-and-disability-compensation/`], ['Personal assault evidence rule', `${cfr}/subpart-A/section-3.304#p-3.304(f)(5)`]],
  },
  {
    id: 'supplemental',
    title: 'A previously decided claim',
    takeaway: 'A Supplemental Claim generally needs new and relevant evidence. A qualifying change in law is another route.',
    details: [
      'Read the decision letter to see what VA accepted and what issue was missing evidence. Evidence is new if it was outside the earlier record. It is relevant if it helps prove or disprove a point that matters to the claim.',
      'Higher-Level Review uses the prior record. Board Appeals have different evidence options depending on the docket. Check the deadlines and available review lanes on your decision letter.',
    ],
    links: [['VA Supplemental Claim evidence rules', `${va}/decision-reviews/supplemental-claim/`], ['Compare decision review options', `${va}/resources/choosing-a-decision-review-option/`]],
  },
  {
    id: 'bdd',
    title: 'Filing before discharge through BDD',
    takeaway: 'VA requires service treatment records for the current period of service and a separation health self-assessment.',
    details: [
      'VA’s BDD instructions say it obtains the service treatment records when you file online. If you file another way, provide a copy with your claim. Follow the instructions for where you’re stationed.',
      'The BDD program normally applies when 180 to 90 days remain before separation. The VA page also explains how to file a disability claim when fewer than 90 days remain.',
    ],
    links: [['VA filing instructions before discharge', `${va}/disability/how-to-file-claim/when-to-file/pre-discharge-claim/`]],
  },
];
