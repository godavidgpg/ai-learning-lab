# %%
# Public English documents, not customer data. This is not fastText reproduction.
import time
import importlib.metadata as metadata
import numpy as np
import matplotlib.pyplot as plt
from sklearn.datasets import fetch_20newsgroups
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.dummy import DummyClassifier
from sklearn.metrics import f1_score, classification_report, ConfusionMatrixDisplay

SEED = 42
MAX_FEATURES = 10000
for package in ['numpy', 'matplotlib', 'scikit-learn']:
    print(package, metadata.version(package))
categories = ['sci.space', 'rec.sport.baseball', 'comp.graphics', 'talk.politics.misc']
# First execution downloads the public dataset and needs internet access.
train = fetch_20newsgroups(subset='train', categories=categories, remove=('headers', 'footers', 'quotes'))
test = fetch_20newsgroups(subset='test', categories=categories, remove=('headers', 'footers', 'quotes'))
# Remove empty and exact duplicate documents. Near-duplicates need a further audit.
seen = set()
def unique_nonempty(texts, labels):
    clean, targets = [], []
    for text, label in zip(texts, labels):
        token = ' '.join(text.split()).lower()
        if token and token not in seen:
            seen.add(token)
            clean.append(text)
            targets.append(label)
    return clean, np.array(targets)
texts, targets = unique_nonempty(train.data, train.target)
test_texts, test_targets = unique_nonempty(test.data, test.target)
x_train, x_valid, y_train, y_valid = train_test_split(texts, targets, test_size=0.25, stratify=targets, random_state=SEED)
print('Train/validation/test:', len(x_train), len(x_valid), len(test_texts))

# %%
def model(ngrams):
    # The vocabulary and IDF fit only on data passed to fit().
    return make_pipeline(TfidfVectorizer(ngram_range=ngrams, max_features=MAX_FEATURES, min_df=2), LogisticRegression(max_iter=400, random_state=SEED))

validation = {}
for ngrams in [(1, 1), (1, 2)]:
    candidate = model(ngrams).fit(x_train, y_train)
    validation[ngrams] = f1_score(y_valid, candidate.predict(x_valid), average='macro')
print('Validation macro-F1:', validation)
chosen = max(validation, key=validation.get)
print('Selected on validation only:', chosen)

# %%
# Final evaluation: do not pick new settings using these numbers.
majority = DummyClassifier(strategy='most_frequent').fit(np.zeros((len(targets), 1)), targets)
base_pred = majority.predict(np.zeros((len(test_targets), 1)))
print('Majority test macro-F1:', f1_score(test_targets, base_pred, average='macro'))
final_models = {}
for ngrams in [(1, 1), (1, 2)]:
    fitted = model(ngrams).fit(texts, targets)
    started = time.perf_counter()
    pred = fitted.predict(test_texts)
    ms = (time.perf_counter() - started) * 1000 / len(test_texts)
    print('ngrams:', ngrams, 'test macro-F1:', f1_score(test_targets, pred, average='macro'), 'ms/document:', ms)
    final_models[ngrams] = fitted
selected_model = final_models[chosen]
pred = selected_model.predict(test_texts)
print(classification_report(test_targets, pred, target_names=train.target_names, zero_division=0))
ConfusionMatrixDisplay.from_predictions(test_targets, pred, display_labels=train.target_names, xticks_rotation=35)
plt.tight_layout()
plt.show()
for i in np.flatnonzero(pred != test_targets)[:10]:
    print('TRUE:', train.target_names[test_targets[i]], 'PRED:', train.target_names[pred[i]], test_texts[i][:240].replace('\n', ' '))
print('Group failures by cause. New settings require a new held-out evaluation set.')
