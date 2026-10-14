# %%
# CartPole: fixed rule vs a linear policy found by random search.
# This is a small control experiment, not PPO or a locomotion paper reproduction.
import time
import importlib.metadata as metadata
import numpy as np
import matplotlib.pyplot as plt
import gymnasium as gym

SEED = 42
CANDIDATES = 60  # First change to try: 20 vs 60; keep evaluation seeds fixed.
TRAIN_SEEDS = list(range(8))
TEST_SEEDS = list(range(1000, 1020))  # Never used to select weights.
for package in ['numpy', 'matplotlib', 'gymnasium']:
    print(package, metadata.version(package))
print('Search budget:', CANDIDATES, 'candidates x', len(TRAIN_SEEDS), 'episodes')

# %%
def episode(weights, seed, half_length=0.5, random_policy=False):
    env = gym.make('CartPole-v1')
    obs, _ = env.reset(seed=seed)
    env.action_space.seed(seed)
    # Gymnasium uses half-length and its derived mass*length in dynamics.
    env.unwrapped.length = half_length
    env.unwrapped.polemass_length = env.unwrapped.masspole * half_length
    trajectory = [float(obs[2])]
    for t in range(500):
        action = env.action_space.sample() if random_policy else int(np.dot(weights, obs) > 0)
        obs, reward, terminated, truncated, info = env.step(action)
        trajectory.append(float(obs[2]))
        if terminated or truncated:
            break
    env.close()
    return t + 1, trajectory

def evaluate(weights, seeds, half_length=0.5, random_policy=False):
    return np.array([episode(weights, s, half_length, random_policy)[0] for s in seeds])

fixed = np.array([0., 0., 1., 0.2])
rng = np.random.default_rng(SEED)
best = fixed.copy()
best_score = evaluate(best, TRAIN_SEEDS).mean()
started = time.perf_counter()
for _ in range(CANDIDATES):
    candidate = fixed + rng.normal(0, 0.5, 4)
    score = evaluate(candidate, TRAIN_SEEDS).mean()
    if score > best_score:
        best, best_score = candidate, score
print('Chosen weights:', best, 'training mean:', best_score)
print('Search seconds:', round(time.perf_counter() - started, 2))

# %%
# Evaluate once after deciding the protocol. Repeatedly tuning on this table
# turns these episodes into validation data; reserve new seeds if you do that.
results = []
for length in [0.5, 0.65]:
    for name, weights, random_policy in [('random', fixed, True), ('fixed', fixed, False), ('searched', best, False)]:
        scores = evaluate(weights, TEST_SEEDS, length, random_policy)
        row = (name, length, round(float(scores.mean()), 2), round(float(scores.std(ddof=1)), 2), float(np.mean(scores == 500)))
        results.append(row)
print('policy | half-length | mean steps | sample std | 500-step fraction')
for row in results:
    print(row)
fig, axes = plt.subplots(1, 2, figsize=(11, 4))
for ax, length in zip(axes, [0.5, 0.65]):
    for name, weights in [('fixed', fixed), ('searched', best)]:
        _, angles = episode(weights, TEST_SEEDS[0], length)
        ax.plot(np.arange(len(angles)) * 0.02, angles, label=name)
    ax.set(title=f'half-length={length}', xlabel='time (s)', ylabel='pole angle (rad)')
    ax.legend()
plt.tight_layout()
plt.show()
print('Write down failures and uncertainty; one trace is not the aggregate result.')
