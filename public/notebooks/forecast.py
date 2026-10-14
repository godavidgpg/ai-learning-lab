# %%
# Synthetic demand teaches protocol, not real-world forecasting performance.
# One-day-ahead rolling prediction: the previous day's true demand is known.
import importlib.metadata as metadata
import numpy as np
import matplotlib.pyplot as plt
from sklearn.ensemble import HistGradientBoostingRegressor
from sklearn.metrics import mean_absolute_error

SEED = 42
N_DAYS = 730
for package in ['numpy', 'matplotlib', 'scikit-learn']:
    print(package, metadata.version(package))
rng = np.random.default_rng(SEED)
days = np.arange(N_DAYS)
demand = 100 + 0.03 * days + 20 * np.sin(2 * np.pi * days / 7) + rng.normal(0, 6, N_DAYS)
# A shift in the late period makes generalization harder on purpose.
demand[620:] += 30
origins = np.arange(14, N_DAYS)
x = np.column_stack([demand[origins - 1], demand[origins - 7], demand[origins - 14], origins % 7])
y = demand[origins]
n_train, n_valid = int(len(y) * 0.6), int(len(y) * 0.8)
train_slice, valid_slice, test_slice = slice(0, n_train), slice(n_train, n_valid), slice(n_valid, None)
print('Forecast target = demand on day t; features use only observations before t.')
print('Chronological split:', n_train, n_valid - n_train, len(y) - n_valid)

# %%
features = {'lag1': [0], 'lag1_7_14_weekday': [0, 1, 2, 3]}
def model():
    return HistGradientBoostingRegressor(max_iter=80, max_leaf_nodes=12, random_state=SEED)
validation = {}
for name, cols in features.items():
    fitted = model().fit(x[train_slice][:, cols], y[train_slice])
    validation[name] = mean_absolute_error(y[valid_slice], fitted.predict(x[valid_slice][:, cols]))
chosen = min(validation, key=validation.get)
print('Validation MAE:', validation, 'chosen:', chosen)

# %%
# Refit on train+validation only, then evaluate on the untouched future period.
predictions = {'previous_day': x[test_slice, 0], 'previous_week': x[test_slice, 1]}
for name, cols in features.items():
    fitted = model().fit(x[:n_valid, cols], y[:n_valid])
    predictions[name] = fitted.predict(x[test_slice][:, cols])
high_threshold = np.quantile(y[:n_train], 0.9)
high = y[test_slice] > high_threshold
print('High-demand threshold fixed from train:', high_threshold)
for name, pred in predictions.items():
    overall = mean_absolute_error(y[test_slice], pred)
    high_error = mean_absolute_error(y[test_slice][high], pred[high]) if high.any() else None
    print(name, 'test MAE:', round(overall, 3), 'high-demand MAE:', high_error)
fig, axes = plt.subplots(2, 1, figsize=(11, 7), sharex=True)
axes[0].plot(origins[test_slice], y[test_slice], label='observed')
axes[0].plot(origins[test_slice], predictions[chosen], label=f'selected: {chosen}')
axes[0].set_ylabel('synthetic demand')
axes[0].legend()
axes[1].plot(origins[test_slice], predictions[chosen] - y[test_slice])
axes[1].axhline(0, color='gray', linestyle='--')
axes[1].set(xlabel='day', ylabel='prediction - observed')
plt.tight_layout()
plt.show()
print('This is one-step-ahead prediction, not a forecast of the whole future from one date.')
print('Next: use real public demand data; define observation availability and retest.')
