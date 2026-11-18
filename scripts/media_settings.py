"""Fixed model/preset allowlist shared with the app; no arbitrary paths or sizes."""
import json,pathlib
def resolve(request,kind):
    models=json.loads((pathlib.Path(__file__).resolve().parents[1]/'packages/media/models.json').read_text())
    model=next((m for m in models if m['kind']==kind and ('model' not in request or m['id']==request['model'])),None)
    if model is None:raise ValueError('Unsupported media model')
    preset=next((p for p in model['presets'] if 'preset' not in request or p['id']==request['preset']),None)
    if preset is None:raise ValueError('Unsupported quality preset')
    seed=request.get('seed')
    if type(seed) is not int or not 0<=seed<=2147483647:raise ValueError('Invalid seed')
    return model,preset
