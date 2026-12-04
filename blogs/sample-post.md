---
title: Fitting a voxelwise encoding model with ridge regression
date: 2026-04-17
category: Model Testing
summary: A from-scratch walkthrough of the workhorse of naturalistic fMRI: build stimulus features, add delays for the hemodynamic response, choose the ridge penalty, and test on held-out data.
readTime: 8
tags: [fMRI, encoding models, Python, regression]
---

Voxelwise encoding models ask a simple question: **can we predict a brain response from a description of the stimulus?** If a model built on some feature space (word embeddings, sound spectrograms, threat distance) predicts a voxel's activity on data it has never seen, that feature space captures something the voxel cares about.

This post builds the whole pipeline in about 60 lines of NumPy. Use it as a template for your own posts: it has headings, a blockquote, a table, inline and display math, and highlighted code.

## The model

For each voxel $v$, we model the BOLD time series $\mathbf{y}_v \in \mathbb{R}^{T}$ as a linear function of stimulus features $\mathbf{X} \in \mathbb{R}^{T \times p}$:

$$
\mathbf{y}_v = \mathbf{X}\,\boldsymbol{\beta}_v + \boldsymbol{\varepsilon}_v
$$

Ridge regression adds an $\ell_2$ penalty so the problem stays well-posed even when $p$ is large compared with $T$:

$$
\hat{\boldsymbol{\beta}}_v = \arg\min_{\boldsymbol{\beta}} \; \lVert \mathbf{y}_v - \mathbf{X}\boldsymbol{\beta} \rVert_2^2 + \alpha \lVert \boldsymbol{\beta} \rVert_2^2 = (\mathbf{X}^\top\mathbf{X} + \alpha \mathbf{I})^{-1}\mathbf{X}^\top \mathbf{y}_v
$$

> The penalty $\alpha$ is not a nuisance parameter. It encodes how much you trust the features, so pick it with cross-validation, never on the test set.

## Step 1: delay the features

The hemodynamic response peaks roughly 4–6 seconds after neural activity. Rather than assume an HRF shape, we stack copies of the features shifted by a few TRs and let the regression learn the shape (a *finite impulse response* model):

```python
import numpy as np

def make_delayed(X, delays=(1, 2, 3, 4)):
    """Stack time-shifted copies of X (T x p) -> (T x p*len(delays))."""
    T, p = X.shape
    out = np.zeros((T, p * len(delays)))
    for i, d in enumerate(delays):
        out[d:, i * p:(i + 1) * p] = X[:T - d]
    return out
```

## Step 2: solve ridge for every voxel at once

Using the SVD $\mathbf{X} = \mathbf{U}\mathbf{S}\mathbf{V}^\top$, the ridge solution for *every* voxel and *every* $\alpha$ costs one decomposition:

$$
\hat{\boldsymbol{\beta}}(\alpha) = \mathbf{V}\,\operatorname{diag}\!\left(\frac{s_i}{s_i^2 + \alpha}\right)\mathbf{U}^\top \mathbf{Y}
$$

```python
def ridge_svd(X, Y, alphas):
    """Return weights for each alpha: list of (p x V) arrays."""
    U, s, Vt = np.linalg.svd(X, full_matrices=False)
    UtY = U.T @ Y
    return [Vt.T @ ((s / (s**2 + a))[:, None] * UtY) for a in alphas]

def corr_cols(A, B):
    """Pearson correlation between matching columns of A and B."""
    A = (A - A.mean(0)) / A.std(0)
    B = (B - B.mean(0)) / B.std(0)
    return (A * B).mean(0)
```

## Step 3: choose $\alpha$ by cross-validation

We split the *training* stories into folds, fit on all but one, and score the held-out fold. Each voxel gets the $\alpha$ with the best mean correlation:

```python
def fit_encoding_model(X_tr, Y_tr, alphas=np.logspace(0, 4, 15), n_folds=5):
    T = X_tr.shape[0]
    folds = np.array_split(np.arange(T), n_folds)   # contiguous blocks keep autocorrelation out of the validation set
    scores = np.zeros((len(alphas), Y_tr.shape[1]))
    for val in folds:
        train = np.setdiff1d(np.arange(T), val)
        for i, W in enumerate(ridge_svd(X_tr[train], Y_tr[train], alphas)):
            scores[i] += corr_cols(X_tr[val] @ W, Y_tr[val]) / n_folds
    best = scores.argmax(0)                           # best alpha per voxel
    W_all = ridge_svd(X_tr, Y_tr, alphas)
    W = np.stack([W_all[b][:, v] for v, b in enumerate(best)], axis=1)
    return W, alphas[best]
```

## Step 4: test on held-out data

Finally, predict a story the model never saw and correlate the prediction with the measured response, voxel by voxel:

```python
W, best_alpha = fit_encoding_model(make_delayed(X_train), Y_train)
r = corr_cols(make_delayed(X_test) @ W, Y_test)
print(f"median r = {np.median(r):.3f}, voxels with r > 0.1: {(r > 0.1).mean():.1%}")
```

## Reading the results

| Quantity | What it tells you | Typical pitfall |
|---|---|---|
| Held-out $r$ per voxel | How much the feature space explains | Comparing $r$ across datasets with different noise ceilings |
| Best $\alpha$ per voxel | How regularized each voxel needs to be | Choosing a single global $\alpha$ for the whole brain |
| Delay weights | The voxel's learned response shape | Too few delays truncates slow responses |

A useful sanity check: shuffle the stimulus features in time (in blocks, to keep autocorrelation) and refit. The resulting null distribution of $r$ tells you which voxels are reliably predicted.

---

*To add a post of your own:* copy this file into `blogs/your-slug.md`, edit the front matter at the top, and add a matching entry to `data/blogs.json`.
