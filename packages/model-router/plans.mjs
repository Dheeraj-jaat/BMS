// Only opt straightforward, explicitly requested study plans into this format.
// Other formats, document answers and ambiguous schedules retain ordinary chat.
const numbers = ['one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen'];
export function requestedPlanDays(messages, sources) {
  if (sources.length || messages.at(-1)?.role !== 'user') return null;
  const prompt = messages.at(-1).content;
  if (typeof prompt !== 'string' || !/^(?:please\s+)?(?:(?:can|could|would) you\s+)?(?:create|make|give|write|design|build|generate)\b/i.test(prompt.trim())) return null;
  if (!/\b(?:study|learn|learning|practice)\b/i.test(prompt)) return null;
  if (!/\bplan\b/i.test(prompt) || /\b(?:json|xml|csv|table|html|yaml|code|poem|story|countdown|backward|backwards|reverse|zero|dates?)\b|day\s*(?:0\b|-\s*\d)|\d\s*(?:to|[–—])\s*\d/i.test(prompt)) return null;
  if (/\b(?:review|critique|feedback|opinion|compare|summarize|translate|starting|start at|beginning|instead|rather than)\b/i.test(prompt)) return null;
  const matches = [...prompt.matchAll(/(?<![\w.\-–—])(?<count>\d+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen)[ -]day\b/gi)];
  if (matches.length !== 1) return null;
  const raw = matches[0].groups.count.toLowerCase();
  const count = /^\d+$/.test(raw) ? Number(raw) : numbers.indexOf(raw) + 1;
  return count >= 1 && count <= 14 ? count : null;
}

export function planSchema(count) {
  return {type:'object',additionalProperties:false,required:['days'],properties:{days:{
    type:'array',minItems:count,maxItems:count,items:{type:'object',additionalProperties:false,
      required:['title','exercise'],properties:{title:{type:'string',minLength:1,maxLength:100},exercise:{type:'string',minLength:1,maxLength:600}}}
  }}};
}

export function renderPlan(content, count) {
  const invalid = () => new Error('The local model returned an invalid daily plan. Try again; no partial answer was saved.');
  let plan;
  try { plan = JSON.parse(content); } catch { throw invalid(); }
  if (!plan || typeof plan !== 'object' || Object.keys(plan).length !== 1 || !Array.isArray(plan.days) || plan.days.length !== count) throw invalid();
  const entries = [];
  for (const day of plan.days) {
    if (!day || typeof day !== 'object' || Object.keys(day).length !== 2) throw invalid();
    for (const [key,max] of [['title',100],['exercise',600]]) {
      if (typeof day[key] !== 'string' || !day[key].trim() || day[key].length > max || /[\x00-\x1f]/.test(day[key])) throw invalid();
    }
    // Titles sometimes contain a redundant (even misnumbered) heading despite
    // the schema prompt. Its ordinal is presentation, not model-authored content:
    // array order is authoritative. Preserve the topic; supply our own heading.
    const title = day.title.trim().replace(/^day\s*[-–—]?\s*\d+\s*[:.\-–—]\s*/i,'').trim();
    if (!title || /\bday\s*[-–—]?\s*\d/i.test(title+' '+day.exercise)) throw invalid();
    entries.push({title,exercise:day.exercise.trim()});
  }
  return entries.map((day,index) => `Day ${index + 1}: ${day.title}\n${day.exercise}`).join('\n\n');
}
