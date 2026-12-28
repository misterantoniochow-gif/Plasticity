# Plasticity

Can a classifier recover a learned skill after losing three quarters of its hidden units?

**[Launch the lab](https://misterantoniochow-gif.github.io/Plasticity/)** · [Captioned demo](https://misterantoniochow-gif.github.io/Plasticity/demo.mp4) · [Trial data](mask-comparison.csv) · [Screenshots](screenshots/)

![Plasticity classifying a handwritten seven](screenshots/01-network.png)

## Run locally

Download the repository ZIP and extract it. Open index.html in a modern browser. All data, training and visualization run locally. No install, account or API key is required. The source is in src/. To rebuild index.html and regenerate the trained checkpoint, run `python3 build.py` with Node.js installed.

## A one-minute demonstration

1. Drag to rotate the 3D model, then press the fit icon to restore its orientation. Start on the included handwritten 7. The network reads it correctly. The large accuracy score covers all 1,797 test digits. The smaller percentage is the model's softmax probability for its prediction on this one digit.
2. Leave Random at 75% and press Apply lesion. The network now reads the 7 as a 4. This example was selected to illustrate a failure. The accuracy metric always uses the complete test set.
3. Open Weights. Start recovery with Compare both strategies selected. Each run begins at the same damaged checkpoint. All 72 disabled units stay offline.
4. Inspect output only. In the change view, the surviving columns in the upper matrix are black because their input weights stayed fixed. Use View results to inspect full retraining. Both matrices now show changes. Return to Network to see the 7 recognized again.
5. Open History for the per-epoch CSV. Reset offers fresh training. For a follow-up experiment, try 90% damage and compare the gap between strategies.

## Default trial

| Stage | Held-out accuracy |
| --- | ---: |
| Baseline after 20 epochs | 95.9% |
| After lesion | 55.3% |
| Output-only recovery, 12 epochs | 93.3% |
| Full recovery, 12 epochs | 96.0% |

The disabled units contribute zero activation and receive no weight updates. Output-only learning adapts the classifier and its biases. Full learning also adapts surviving hidden units. The large gain from output-only training suggests the surviving representations still contained useful digit information. A single run does not establish a general advantage. The tiny difference between baseline and full recovery does not show that injury improves performance.

## Ten damage patterns

Run `node verify.cjs` from the repository root with Node.js 18 or later. It reproduces the [12 demo epochs](default-trial.csv), checks frozen and disabled weights, and writes [mask-comparison.csv](mask-comparison.csv). No dependencies are needed.

With the same trained model and 72 units disabled, ten random masks (seeds 823–832, including the demo) produced the following means.

| Stage | Mean test accuracy |
| --- | ---: |
| After damage | 51.5% |
| Output only | 93.6% |
| Full retraining | 95.8% |

Full retraining scored higher for all ten masks. This measures sensitivity to the choice of disabled units on one network. All runs share a checkpoint, examples, training order and test set.

## Method and limits

The model has 64 normalized pixel inputs, 96 ReLU units, and 10 softmax outputs. It uses cross-entropy, per-example stochastic gradient descent and a decaying learning rate. The same training order is used for both strategies. Initialization seed 12345 and random lesion seed 823 make the default comparison repeatable. Repeating a trial with the same settings is a replay, not an independent replication.

The analogy to neural plasticity is limited to changes in the strengths of surviving connections. The 3D brain surface, pathways, and pulses are illustrative. Large nodes reflect actual hidden activations. Regional lesions use proximity in 3D model coordinates. This network has no anatomical organization or hidden-to-hidden synapses. No clinical inference follows from the experiment.

## Data credit

E. Alpaydin and C. Kaynak (1998), [Optical Recognition of Handwritten Digits](https://doi.org/10.24432/C50P49), UCI Machine Learning Repository, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Original training and test splits preserved, with 3,823 samples from 30 training writers and 1,797 from 13 different test writers. The two CSV files were repacked as base64-encoded bytes. Intensities are divided by 16 during inference and training.

## Credits and development tools

OpenAI ChatGPT and Codex contributed to brainstorming, implementation, visualization, testing, analysis and submission materials. The project creator selected the concept and directed the visual redesign. The app uses native browser APIs. Builds use Python and Node.js. Browser testing and demo capture used Playwright and Chrome. FFmpeg encoded the silent captioned video.
