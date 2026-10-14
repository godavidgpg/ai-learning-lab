"""Execute the supplied Python notebooks with their real libraries and public data."""
import json
import os
import pathlib
import sys
import numpy as np
os.environ['MPLBACKEND'] = 'Agg'
import matplotlib.pyplot as plt
root = pathlib.Path(__file__).resolve().parent.parent
for name in ['forecast', 'balance', 'text']:
    nb = json.loads((root / 'public' / 'notebooks' / f'{name}.ipynb').read_text(encoding='utf-8'))
    ns = {}
    for cell in nb['cells']:
        if cell['cell_type'] != 'code':
            continue
        code = ''.join(cell['source'])
        if code.startswith('%pip'):
            continue
        exec(compile(code, f'{name}.ipynb', 'exec'), ns)
    if name == 'balance':
        assert set(ns['TRAIN_SEEDS']).isdisjoint(ns['TEST_SEEDS'])
        assert len(ns['results']) == 6
        assert all(1 <= r[2] <= 500 for r in ns['results'])
        assert ns['episode'](ns['fixed'], 1000)[0] == ns['episode'](ns['fixed'], 1000)[0]
    elif name == 'forecast':
        assert ns['n_train'] < ns['n_valid'] < len(ns['y'])
        assert all(np.isfinite(v).all() for v in ns['predictions'].values())
        assert np.array_equal(ns['x'][:, 0], ns['demand'][ns['origins'] - 1])
    else:
        assert not set(ns['texts']).intersection(ns['test_texts'])
        assert len(ns['pred']) == len(ns['test_targets'])
        assert len(ns['final_models']) == 2
    plt.close('all')
    print('PASS executed notebook:', name)
