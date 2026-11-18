import fs from 'node:fs';
export const CATALOG=JSON.parse(fs.readFileSync(new URL('./models.json',import.meta.url),'utf8'));
export function mediaSettings(kind, options={}) {
  if (!options || typeof options!=='object' || Array.isArray(options)) throw new Error('Invalid media settings.');
  const model=options.model===undefined?CATALOG.find(m=>m.kind===kind):CATALOG.find(m=>m.id===options.model && m.kind===kind);
  if(!model)throw new Error('Choose a supported model for this media type.');
  const preset=options.preset===undefined?model.presets[0]:model.presets.find(p=>p.id===options.preset);
  if(!preset)throw new Error('Choose a supported quality preset.');
  if(options.seed!==undefined && (!Number.isSafeInteger(options.seed)||options.seed<0||options.seed>2147483647))throw new Error('Seed must be an integer from 0 to 2147483647.');
  return {model:model.id,preset:preset.id,...(options.seed===undefined?{}:{seed:options.seed})};
}
